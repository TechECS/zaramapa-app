import { leerConfiguracion, type Configuracion } from "../dominio/configuracion";
import type { Almacen, RepositorioConfiguracion } from "./puertos";

const CLAVE = "configuracion";
const ENTRE_CONSULTAS_MS = 5 * 60_000;
/** Lo que se espera a la configuración nueva al abrir. Si tarda más, se aplica en cuanto llegue. */
const MARGEN_AL_ABRIR_MS = 2_000;

/**
 * La configuración que se cambia sin reinstalar la app. Se usa siempre la última que se recibió bien; hasta la primera,
 * la incluida al compilar.
 */
export class GestorConfiguracion {
  private configuracion: Configuracion;
  private inicio?: Promise<void>;
  private consultada = -Infinity;
  private readonly oyentes = new Set<() => void>();

  constructor(
    private readonly repositorio: RepositorioConfiguracion,
    private readonly almacen: Almacen,
    private readonly incluida: Configuracion,
    private readonly ahora: () => number = Date.now,
    private readonly margen = MARGEN_AL_ABRIR_MS,
  ) {
    this.configuracion = incluida;
  }

  leer = (): Configuracion => this.configuracion;

  suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  };

  /** Termina cuando ya se puede usar: con la nueva o, si tarda, con la última buena. Solo se hace una vez. */
  iniciar(): Promise<void> {
    this.inicio ??= this.abrir();
    return this.inicio;
  }

  /** Pregunta si ha cambiado. Se puede llamar a menudo: solo consulta de vez en cuando. */
  async actualizar(): Promise<void> {
    if (this.ahora() - this.consultada < ENTRE_CONSULTAS_MS) return;
    this.consultada = this.ahora();
    // Sin conexión, o si el archivo tiene un error, se sigue con la que había
    const recibida = await this.repositorio.publicada().catch(() => null);
    if (recibida && this.aplicar(recibida))
      this.almacen.guardar(CLAVE, this.configuracion).catch(() => undefined);
  }

  private async abrir(): Promise<void> {
    const guardada = await this.almacen.leer(CLAVE).catch(() => null);
    if (guardada) this.aplicar(guardada);
    let reloj: ReturnType<typeof setTimeout> | undefined;
    const margen = new Promise<void>((seguir) => (reloj = setTimeout(seguir, this.margen)));
    await Promise.race([this.actualizar(), margen]);
    clearTimeout(reloj);
  }

  /** Falso si no es válida. */
  private aplicar(json: unknown): boolean {
    try {
      this.configuracion = leerConfiguracion(json, this.incluida);
    } catch {
      return false;
    }
    this.oyentes.forEach((oyente) => oyente());
    return true;
  }
}
