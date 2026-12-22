import type { Tema } from "../dominio/notificacion";
import type { Almacen, ServicioNotificaciones } from "./puertos";

export interface EstadoNotificaciones {
  activos: readonly string[];
  /** Falso cuando el teléfono no deja que la app muestre avisos. */
  permitidas: boolean;
}

/** Lo que se ha elegido para cada tema. Un tema que nunca se ha tocado no aparece. */
type Elecciones = Record<string, boolean>;

const CLAVE_ELECCIONES = "notificaciones";

/** A qué avisos se ha apuntado quien usa la app. Ninguno viene activado. */
export class GestorNotificaciones {
  private estado: EstadoNotificaciones = { activos: [], permitidas: true };
  private elecciones: Elecciones = {};
  private readonly oyentes = new Set<() => void>();

  constructor(
    readonly temas: readonly Tema[],
    private readonly servicio: ServicioNotificaciones,
    private readonly almacen: Almacen,
  ) {}

  get disponible(): boolean {
    return this.servicio.disponible;
  }

  leer = (): EstadoNotificaciones => this.estado;

  suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  };

  /**
   * Recupera lo elegido y lo vuelve a comunicar, por si la última vez no había conexión o el teléfono es otro.
   * Si no se ha elegido nada, no se comunica nada.
   */
  async iniciar(): Promise<void> {
    if (!this.disponible) return;
    const guardadas = await this.almacen.leer<Elecciones>(CLAVE_ELECCIONES).catch(() => null);
    // Lo que se haya tocado mientras se leía es más reciente que lo guardado
    this.elecciones = { ...guardadas, ...this.elecciones };
    this.publicarActivos();
    await this.revisarPermiso();
    this.temas.filter(({ clave }) => clave in this.elecciones).forEach((t) => this.comunicar(t));
  }

  async alternar(clave: string): Promise<void> {
    const tema = this.temas.find((t) => t.clave === clave);
    if (!tema || !this.disponible) return;
    const activar = !this.elecciones[clave];
    if (activar) {
      const permitidas = await this.servicio.pedirPermiso(tema).catch(() => false);
      this.publicar({ permitidas });
      if (!permitidas) return;
    }
    this.elecciones = { ...this.elecciones, [clave]: activar };
    this.publicarActivos();
    this.almacen.guardar(CLAVE_ELECCIONES, this.elecciones).catch(() => undefined);
    this.comunicar(tema);
  }

  /** Solo importa si hay algún aviso activado: sin ninguno no se molesta con el permiso. */
  async revisarPermiso(): Promise<void> {
    if (!this.disponible) return;
    const permitidas = await this.servicio.permitidas().catch(() => true);
    this.publicar({ permitidas: permitidas || !this.estado.activos.length });
  }

  /** Un tema que esta versión no conoce se ignora: la app se abre donde estaba. */
  alTocar(oyente: (tema: Tema) => void): () => void {
    if (!this.disponible) return () => undefined;
    return this.servicio.alTocar((clave) => {
      const tema = this.temas.find((t) => t.clave === clave);
      if (tema) oyente(tema);
    });
  }

  /** No se espera: sin conexión puede tardar, y al abrir la app se repite. */
  private comunicar(tema: Tema) {
    const orden = this.elecciones[tema.clave]
      ? this.servicio.apuntar(tema)
      : this.servicio.borrar(tema);
    orden.catch(() => undefined);
  }

  private publicarActivos() {
    this.publicar({
      activos: this.temas.map(({ clave }) => clave).filter((c) => this.elecciones[c]),
    });
  }

  private publicar(cambio: Partial<EstadoNotificaciones>) {
    this.estado = { ...this.estado, ...cambio };
    this.oyentes.forEach((oyente) => oyente());
  }
}
