import type { NombreIcono } from "../marca/glifos";
import temas from "./temas.json";

/** Un tipo de aviso al que se puede apuntar quien usa la app. */
export interface Tema {
  clave: string;
  nombre: string;
  descripcion: string;
  icono: NombreIcono;
  /** Pestaña que se abre al tocar la notificación. */
  seccion: "mapa" | "cerca" | "infografias" | "mas";
}

/** La lista está en un JSON porque también la lee el envío (`scripts/notificaciones/enviar.mjs`). */
export const TEMAS = temas as Tema[];
