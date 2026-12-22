import type { Geometry } from "geojson";
import type { NombreIcono } from "../marca/glifos";
import type { Coordenada } from "./geografia";

/** Función del color, no el color: la interfaz lo traduce con la paleta de la marca. */
export type Tono = "bien" | "atencion" | "mal" | "neutro";

export interface Fila {
  etiqueta: string;
  valor: string;
  /** Resalta la fila con el color de ese estado. */
  resalte?: Tono;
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

export type ColorHex = `#${string}`;

/** Dibujo de un elemento que no usa marcador: una zona, una línea o un punto de color. */
export interface Forma {
  geometria: Geometry;
  color: ColorHex;
  borde: ColorHex;
  opacidad: number;
  grosor: number;
  radio: number;
  /** Icono que se dibuja dentro de un punto. */
  icono?: NombreIcono;
  /** Línea discontinua: px de raya y de hueco. */
  discontinua?: readonly [number, number];
}

export interface Elemento extends Coordenada {
  id: string;
  /** Marcador de la marca, `<icono>-<color>`. */
  marcador: string;
  titulo: string;
  subtitulo: string;
  /**
   * Dato corto que se lee en el mapa sin abrir la ficha (un precio, las bicis libres). Donde se solapan, queda encima
   * el de mayor `prioridad`.
   */
  etiqueta?: { texto: string; prioridad: number };
  /** Cantidad que aporta a su grupo cuando la capa agrupa sumando. */
  cantidad?: number;
  distintivos?: Distintivo[];
  bloques?: Bloque[];
  enlaces?: Enlace[];
  /** Tramos de calle afectados, como listas de [lng, lat]. */
  tramos?: { color: "naranja-oscuro" | "naranja" | "amarillo"; lineas: [number, number][][] };
  /** Con forma, el marcador solo se ve en la ficha. */
  forma?: Forma;
}

export interface Opcion {
  clave: string;
  nombre: string;
}

/** El elemento que más interesa de una capa, como la gasolinera más barata. Siempre se ve en el mapa. */
export interface Destacado {
  id: string;
  titulo: string;
  dato: string;
}

export interface EntradaLeyenda {
  color: "cielo" | "amarillo" | "naranja" | "naranja-oscuro" | ColorHex;
  texto: string;
}

export interface ResultadoCapa {
  elementos: Elemento[];
  destacado?: Destacado;
  leyenda?: EntradaLeyenda[];
  /** Algo que la persona debe saber de estos datos («sin precios ahora»). */
  aviso?: string;
  /** Faltan datos por un fallo pasajero: se vuelven a pedir enseguida, sin esperar al refresco normal. */
  incompleto?: boolean;
}

export type Categoria = "Tráfico y aparcamiento" | "Transporte" | "Servicios" | "Explorar Zaragoza";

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
  /** Apartado dentro de su categoría. */
  grupo?: string;
  descripcion?: string;
  fuente: string;
  /** Junta los marcadores próximos y enseña cuántos son o, con `sumar`, el total de sus cantidades. */
  agrupar?: true | { sumar: string };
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
