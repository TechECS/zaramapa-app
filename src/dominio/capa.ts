import type { NombreIcono } from "../marca/glifos";
import type { Coordenada } from "./geografia";

/** Función del color, no el color: la interfaz lo traduce con la paleta de la marca. */
export type Tono = "bien" | "atencion" | "mal" | "neutro";

export interface Fila {
  etiqueta: string;
  valor: string;
}

export interface Distintivo {
  texto: string;
  tono: Tono;
}

export interface Enlace {
  texto: string;
  url: string;
  icono: NombreIcono;
}

export interface Llegada {
  linea: string;
  destino: string;
  tiempos: string[];
}

/** Partes de una ficha. La interfaz sabe pintar cada tipo y las capas solo los describen. */
export type Bloque =
  | { tipo: "filas"; filas: Fila[] }
  | { tipo: "panel"; titulo: string; llegadas: Llegada[]; vacio: string }
  | { tipo: "imagen"; url: string; descripcion: string }
  | { tipo: "texto"; texto: string };

export interface Elemento extends Coordenada {
  id: string;
  /** Marcador de la marca, `<icono>-<color>`. */
  marcador: string;
  titulo: string;
  subtitulo: string;
  /** Dato corto que acompaña al marcador en el mapa (un precio, las bicis libres). */
  etiqueta?: string;
  distintivos?: Distintivo[];
  bloques?: Bloque[];
  enlaces?: Enlace[];
  /** Tramos de calle afectados, como listas de [lng, lat]. */
  tramos?: { color: "naranja-oscuro" | "naranja" | "amarillo"; lineas: [number, number][][] };
}

export interface Opcion {
  clave: string;
  nombre: string;
}

export interface ResultadoCapa {
  elementos: Elemento[];
  /** Algo que la persona debe saber de estos datos («sin precios ahora»). */
  aviso?: string;
}

export type Categoria = "Tráfico y aparcamiento" | "Transporte" | "Servicios";

/**
 * Contrato de una capa del mapa. Para añadir una capa basta con cumplirlo en un archivo de
 * `src/datos/capas/` y registrarla en `src/composicion.ts`: el mapa, «Capas», «Cerca» y la ficha
 * trabajan solo con este contrato.
 */
export interface Capa {
  clave: string;
  nombre: string;
  icono: NombreIcono;
  categoria: Categoria;
  fuente: string;
  /** Junta los marcadores próximos cuando hay muchos. */
  agrupar?: boolean;
  /** Sale en «Cerca de ti». */
  enCerca?: boolean;
  /** Cada cuántos milisegundos caducan los datos. Sin valor, no se vuelven a pedir. */
  refresco?: number;
  /** Variantes entre las que se elige una (por ejemplo, el combustible). La primera es la inicial. */
  opciones?: readonly Opcion[];
  cargar(opcion?: string): Promise<ResultadoCapa>;
  /** Datos en vivo que se piden al abrir la ficha y cada 30 s mientras siga abierta. */
  detalle?(elemento: Elemento): Promise<Bloque[]>;
}
