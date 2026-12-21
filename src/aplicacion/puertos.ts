import type { Coordenada } from "../dominio/geografia";
import type { Infografia } from "../dominio/infografia";

/** Lo que la aplicación necesita de fuera. Las implementaciones están en `src/datos`. */
export interface ClienteHttp {
  json<T = unknown>(url: string): Promise<T>;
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

export interface RepositorioContenido {
  infografias(): Promise<Infografia[]>;
}
