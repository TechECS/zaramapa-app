import type { Capa, ResultadoCapa } from "../dominio/capa";
import type { CatalogoCapas } from "./catalogoCapas";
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
  activas: string[];
  opciones: Record<string, string>;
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
  private readonly oyentes = new Set<() => void>();
  private readonly turnos = new Map<string, number>();
  private readonly enCurso = new Map<string, Promise<void>>();

  constructor(
    private readonly catalogo: CatalogoCapas,
    private readonly almacen: Almacen,
    private readonly iniciales: readonly string[],
    private readonly ahora: () => number = Date.now,
  ) {
    this.estado = { activas: [], capas: {} };
  }

  leer = (): EstadoCapas => this.estado;

  suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  };

  /** Recupera las capas y opciones de la última vez y carga las encendidas. */
  async iniciar(): Promise<void> {
    const guardadas = await this.almacen.leer<Preferencias>(CLAVE_PREFERENCIAS).catch(() => null);
    this.opciones = guardadas?.opciones ?? {};
    const activas = (guardadas?.activas ?? this.iniciales).filter((c) => this.catalogo.obtener(c));
    this.publicar({ activas });
    await Promise.all(activas.map((clave) => this.asegurar(clave)));
  }

  async alternar(clave: string): Promise<void> {
    if (!this.catalogo.obtener(clave)) return;
    const encendida = this.estado.activas.includes(clave);
    this.publicar({
      activas: encendida
        ? this.estado.activas.filter((c) => c !== clave)
        : [...this.estado.activas, clave],
    });
    this.recordar();
    if (!encendida) await this.asegurar(clave);
  }

  /** Deja solo estas capas, sin cambiar las que se recuerdan para la próxima vez. */
  async mostrarSolo(claves: readonly string[]): Promise<void> {
    const activas = claves.filter((c) => this.catalogo.obtener(c));
    this.publicar({ activas });
    await Promise.all(activas.map((clave) => this.asegurar(clave)));
  }

  quitarTodas(): void {
    this.publicar({ activas: [] });
    this.recordar();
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
    const { activas } = this.estado;
    const preferencias: Preferencias = { activas: [...activas], opciones: this.opciones };
    // Si no se puede guardar, la app funciona igual: solo no recordará la selección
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
