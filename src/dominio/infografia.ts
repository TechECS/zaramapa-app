import type { Coordenada } from "./geografia";

export interface Trozo {
  texto: string;
  estilo?: "negrita" | "cursiva";
  url?: string;
}

export interface Figura {
  imagen: string;
  /** La misma en SVG, para ampliarla sin que pierda nitidez. */
  vector?: string;
  descripcion: string;
  pie: string;
  /** Ancho entre alto. */
  proporcion?: number;
}

/** Vídeo de YouTube. */
export interface Video {
  id: string;
  titulo: string;
}

/** Partes del texto de un post. La interfaz sabe pintar cada tipo. */
export type BloqueTexto =
  | { tipo: "titulo"; nivel: 2 | 3; trozos: Trozo[] }
  | { tipo: "parrafo"; trozos: Trozo[] }
  | { tipo: "cita"; trozos: Trozo[] }
  /** `referencias`: las fuentes del final del post, que se leen como una nota. */
  | { tipo: "lista"; puntos: Trozo[][]; referencias?: true }
  | { tipo: "figura"; figura: Figura };

export interface Encuadre {
  centro: Coordenada;
  zoom: number;
}

export interface MapaDePost {
  capas: string[];
  encuadre?: Encuadre;
  /** El mismo mapa en la web, para las capas que la app no tiene. */
  url: string;
}

export interface Post {
  tema: string;
  firma: string;
  figura?: Figura;
  cuerpo: BloqueTexto[];
  mapa?: MapaDePost;
  /** Se publican a lo largo del mes: puede no haber ninguno. */
  videos: Video[];
  tiktok?: string;
}

export interface Infografia {
  id: string;
  titulo: string;
  resumen: string;
  /** AAAA-MM-DD */
  fecha: string;
  imagen: string;
  url: string;
  /** Sin él, la infografía solo se puede leer en la web. */
  post?: Post;
}
