import type { SolicitudAlertas } from "../dominio/alertas";
import type { Capa } from "../dominio/capa";
import type { Coordenada } from "../dominio/geografia";
import type { Infografia } from "../dominio/infografia";
import type { Tema } from "../dominio/notificacion";

/** Lo que la aplicación necesita de fuera. Las implementaciones están en `src/datos`. */
export interface ClienteHttp {
  json<T = unknown>(url: string): Promise<T>;
}

export interface EmisorHttp {
  /** Falla, con el motivo, si el servidor no confirma que lo ha recibido. */
  enviar(url: string, datos: object): Promise<void>;
}

export interface Almacen {
  leer<T>(clave: string): Promise<T | null>;
  guardar<T>(clave: string, valor: T): Promise<void>;
}

export type ResultadoUbicacion =
  { estado: "ok"; posicion: Coordenada } | { estado: "sin-permiso" } | { estado: "no-disponible" };

export interface ServicioUbicacion {
  actual(): Promise<ResultadoUbicacion>;
}

export interface Contenido {
  infografias: Infografia[];
  /** Capas de «Explorar Zaragoza». */
  capas: Capa[];
}

export interface RepositorioContenido {
  publicado(): Promise<Contenido>;
}

export interface RepositorioConfiguracion {
  /** Lo publicado, sin comprobar. */
  publicada(): Promise<unknown>;
}

export interface ListaEsperaAlertas {
  apuntar(solicitud: SolicitudAlertas): Promise<void>;
}

export interface ServicioNotificaciones {
  /** Falso si esta compilación no puede recibir avisos. */
  readonly disponible: boolean;
  permitidas(): Promise<boolean>;
  pedirPermiso(tema: Tema): Promise<boolean>;
  apuntar(tema: Tema): Promise<void>;
  borrar(tema: Tema): Promise<void>;
  /** Avisa de la clave del tema cuando se toca una notificación, también si eso abrió la app. */
  alTocar(oyente: (tema: string) => void): () => void;
}
