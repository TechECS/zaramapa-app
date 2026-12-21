export interface Coordenada {
  lat: number;
  lng: number;
}

/** Zona que cubre ZaraMapa, la misma que en la web. */
export const ZONA = { oeste: -1.1, sur: 41.52, este: -0.7, norte: 41.8 } as const;
export const CENTRO: Coordenada = { lat: 41.6561, lng: -0.8773 };

const RADIO_TIERRA_M = 6_371_000;
const aRadianes = (grados: number) => (grados * Math.PI) / 180;

export const dentroDeLaZona = (lat: number, lng: number) =>
  lat > ZONA.sur && lat < ZONA.norte && lng > ZONA.oeste && lng < ZONA.este;

/** Distancia en metros en línea recta (haversine). */
export function distancia(a: Coordenada, b: Coordenada): number {
  const dLat = aRadianes(b.lat - a.lat);
  const dLng = aRadianes(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(aRadianes(a.lat)) * Math.cos(aRadianes(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIO_TIERRA_M * Math.asin(Math.sqrt(h));
}

export const distanciaLegible = (metros: number) =>
  metros < 1000
    ? `${Math.round(metros / 10) * 10} m`
    : `${(metros / 1000).toFixed(1).replace(".", ",")} km`;
