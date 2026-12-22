import type { Capa, ResultadoCapa } from "../dominio/capa";
import type { CatalogoCapas } from "./catalogoCapas";
import type { Configuracion } from "../dominio/configuracion";
import type { Almacen } from "./puertos";

export interface EstadoCapa extends ResultadoCapa {
  fase: "cargando" | "lista" | "error";
  error?: string;
  opcion?: string;
  /** Momento de la última carga correcta. */
  cargada: number;
}

export interface EstadoCapas {
  activas: readonly string[];
  capas: Readonly<Record<string, EstadoCapa>>;
}

interface Preferencias {
  opciones: Record<string, string>;
  /** Las capas que dejó puestas quien usa la app. Falta si nunca las ha cambiado. */
  elegidas?: readonly string[];
}

const CLAVE_PREFERENCIAS = "capas";
const REINTENTO_MS = 90_000;

/**
 * Qué capas están encendidas y qué datos tiene cada una. No depende de React: avisa de los cambios a
 * quien se suscriba, y el estado que entrega es inmutable.
 */
export class GestorCapas {
  private estado: EstadoCapas;
  private opciones: Record<string, string> = {};
  private elegidas?: readonly string[];
  /** Ya se ha tocado el mapa: lo que se decida al abrir llega tarde. */
  private tocado = false;
  private abierto = false;
  private readonly oyentes = new Set<() => void>();
  private readonly turnos = new Map<string, number>();
  private readonly enCurso = new Map<string, Promise<void>>();

  constructor(
    private readonly catalogo: CatalogoCapas,
    private readonly almacen: Almacen,
    /** Las que se encienden si no se ha elegido otra cosa. */
    private readonly iniciales: () => Promise<readonly string[]>,
    private readonly ahora: () => number = Date.now,
  ) {
    this.estado = { activas: [], capas: {} };
  }

  leer = (): EstadoCapas => this.estado;

  suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  };

  /** Enciende las capas que se eligieron la última vez, con sus opciones (el combustible), o las iniciales. */
  async iniciar(): Promise<void> {
    const guardadas = await this.almacen.leer<Preferencias>(CLAVE_PREFERENCIAS).catch(() => null);
    this.opciones = { ...guardadas?.opciones, ...this.opciones };
    this.elegidas ??= guardadas?.elegidas;
    const alAbrir = this.elegidas ?? (await this.iniciales());
    this.abierto = true;
    if (!this.tocado) await this.encender(alAbrir);
  }

  async alternar(clave: string): Promise<void> {
    if (!this.catalogo.obtener(clave)) return;
    const encendida = this.estado.activas.includes(clave);
    this.elegir(
      encendida ? this.estado.activas.filter((c) => c !== clave) : [...this.estado.activas, clave],
    );
    if (!encendida) await this.asegurar(clave);
  }

  /** Deja solo estas capas, sin recordarlas: las pide un post, no quien usa la app. */
  async mostrarSolo(claves: readonly string[]): Promise<void> {
    this.tocado = true;
    await this.encender(claves);
  }

  quitarTodas(): void {
    this.elegir([]);
  }

  /**
   * Aplica la configuración recibida: retira las capas apagadas y, si aún no se ha tocado el mapa, pone las que tocan al
   * abrir. Puede llegar con la app ya abierta.
   */
  async configurar({ alAbrir, apagadas }: Configuracion["capas"]): Promise<void> {
    this.catalogo.apagar(apagadas);
    if (this.abierto && !this.tocado) await this.encender(this.elegidas ?? alAbrir);
    else this.publicar({ activas: this.conocidas(this.estado.activas) });
  }

  async elegirOpcion(clave: string, opcion: string): Promise<void> {
    const capa = this.catalogo.obtener(clave);
    if (!capa?.opciones?.some((o) => o.clave === opcion)) return;
    this.opciones = { ...this.opciones, [clave]: opcion };
    this.recordar();
    await this.pedir(capa);
  }

  /** Carga la capa si no tiene datos o si han caducado. */
  async asegurar(clave: string): Promise<void> {
    const capa = this.catalogo.obtener(clave);
    if (!capa) return;
    const actual = this.estado.capas[clave];
    const duracion = actual?.incompleto ? REINTENTO_MS : (capa.refresco ?? Infinity);
    const vigente = actual?.fase === "lista" && this.ahora() - actual.cargada < duracion;
    if (vigente) return;
    await (this.enCurso.get(clave) ?? this.pedir(capa));
  }

  async refrescarCaducadas(): Promise<void> {
    await Promise.all(this.estado.activas.map((clave) => this.asegurar(clave)));
  }

  private conocidas(claves: readonly string[]): string[] {
    return claves.filter((c) => this.catalogo.obtener(c));
  }

  private async encender(claves: readonly string[]): Promise<void> {
    const activas = this.conocidas(claves);
    this.publicar({ activas });
    await Promise.all(activas.map((clave) => this.asegurar(clave)));
  }

  private elegir(activas: readonly string[]) {
    this.tocado = true;
    this.elegidas = activas;
    this.publicar({ activas });
    this.recordar();
  }

  private pedir(capa: Capa): Promise<void> {
    const peticion = this.cargar(capa).finally(() => {
      if (this.enCurso.get(capa.clave) === peticion) this.enCurso.delete(capa.clave);
    });
    this.enCurso.set(capa.clave, peticion);
    return peticion;
  }

  private async cargar(capa: Capa): Promise<void> {
    const { clave } = capa;
    const turno = (this.turnos.get(clave) ?? 0) + 1;
    this.turnos.set(clave, turno);
    const opcion = this.opciones[clave] ?? capa.opciones?.[0]?.clave;
    const previa = this.estado.capas[clave];
    // Un refresco no borra lo que ya se ve en el mapa
    const base = {
      ...previa,
      elementos: previa?.elementos ?? [],
      cargada: previa?.cargada ?? 0,
      opcion,
    };
    if (!base.elementos.length) this.publicarCapa(clave, { ...base, fase: "cargando" });
    try {
      const resultado = await capa.cargar(opcion);
      if (this.turnos.get(clave) !== turno) return; // ya hay una petición más nueva
      this.publicarCapa(clave, { ...resultado, fase: "lista", opcion, cargada: this.ahora() });
    } catch (e) {
      if (this.turnos.get(clave) !== turno) return;
      const error = e instanceof Error ? e.message : String(e);
      this.publicarCapa(clave, { ...base, fase: "error", error });
    }
  }

  private recordar() {
    const preferencias: Preferencias = { opciones: this.opciones, elegidas: this.elegidas };
    // Si no se puede guardar, la app funciona igual: solo no recordará lo elegido
    this.almacen.guardar(CLAVE_PREFERENCIAS, preferencias).catch(() => undefined);
  }

  private publicarCapa(clave: string, capa: EstadoCapa) {
    this.publicar({ capas: { ...this.estado.capas, [clave]: capa } });
  }

  private publicar(cambio: Partial<EstadoCapas>) {
    this.estado = { ...this.estado, ...cambio };
    this.oyentes.forEach((oyente) => oyente());
  }
}
