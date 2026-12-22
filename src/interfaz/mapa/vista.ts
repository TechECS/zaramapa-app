import type { Coordenada } from "../../dominio/geografia";

/** Lo que enseña el mapa: su centro, su zoom y el tamaño en px. */
export interface Vista {
  centro: Coordenada;
  zoom: number;
  ancho: number;
  alto: number;
}

export interface Punto {
  x: number;
  y: number;
}

const TESELA = 512;

/** Proyección del mapa (Web Mercator), en px del mundo entero a ese zoom. */
function aPx({ lat, lng }: Coordenada, zoom: number): Punto {
  const mundo = TESELA * 2 ** zoom;
  const seno = Math.sin((lat * Math.PI) / 180);
  return {
    x: ((lng + 180) / 360) * mundo,
    y: (0.5 - Math.log((1 + seno) / (1 - seno)) / (4 * Math.PI)) * mundo,
  };
}

function aCoordenada({ x, y }: Punto, zoom: number): Coordenada {
  const mundo = TESELA * 2 ** zoom;
  const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / mundo))) * 180) / Math.PI;
  return { lat, lng: (x / mundo) * 360 - 180 };
}

/** Dónde cae un sitio en la pantalla del mapa, aunque quede fuera de ella. */
export function enPantalla(sitio: Coordenada, { centro, zoom, ancho, alto }: Vista): Punto {
  const [p, c] = [aPx(sitio, zoom), aPx(centro, zoom)];
  return { x: p.x - c.x + ancho / 2, y: p.y - c.y + alto / 2 };
}

/** Centro que necesita el mapa para que el sitio quede `px` por encima del medio. */
export function centroConHueco(sitio: Coordenada, zoom: number, px: number): Coordenada {
  const p = aPx(sitio, zoom);
  return aCoordenada({ x: p.x, y: p.y + px }, zoom);
}

export interface Margenes {
  arriba: number;
  derecha: number;
  abajo: number;
  izquierda: number;
}

/**
 * Punto del borde de la zona libre que apunta hacia un sitio que no se ve, y el giro de la flecha en grados.
 * Si el sitio está a la vista, no hace falta flecha.
 */
export function haciaFuera(
  sitio: Coordenada,
  vista: Vista,
  margen: Margenes,
): (Punto & { giro: number }) | null {
  const { ancho, alto } = vista;
  const p = enPantalla(sitio, vista);
  if (p.x > 0 && p.x < ancho && p.y > 20 && p.y < alto) return null;
  const caja = {
    x1: margen.izquierda,
    x2: ancho - margen.derecha,
    y1: margen.arriba,
    y2: alto - margen.abajo,
  };
  const [cx, cy] = [(caja.x1 + caja.x2) / 2, (caja.y1 + caja.y2) / 2];
  const [dx, dy] = [p.x - cx, p.y - cy];
  const avance = Math.min(
    dx ? ((dx > 0 ? caja.x2 : caja.x1) - cx) / dx : Infinity,
    dy ? ((dy > 0 ? caja.y2 : caja.y1) - cy) / dy : Infinity,
  );
  return {
    x: cx + dx * avance,
    y: cy + dy * avance,
    giro: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}
