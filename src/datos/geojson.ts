import type { Feature, FeatureCollection } from "geojson";
import type { ClienteHttp } from "../aplicacion/puertos";
import type { Coordenada } from "../dominio/geografia";

export type Propiedades = Record<string, unknown>;
export interface Punto extends Coordenada {
  propiedades: Propiedades;
}

const POR_PAGINA = 500;
const MAXIMO = 5000;

function primeraCoordenada(coordenadas: unknown): [number, number] | null {
  let c = coordenadas;
  while (Array.isArray(c) && Array.isArray(c[0])) c = c[0];
  return Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]) ? [c[0], c[1]] : null;
}

/** Elementos con posición. Los que no la tienen se descartan. */
export function aPuntos(features: readonly Feature[]): Punto[] {
  return features.flatMap((f) => {
    const c =
      f.geometry && "coordinates" in f.geometry ? primeraCoordenada(f.geometry.coordinates) : null;
    return c ? [{ lng: c[0], lat: c[1], propiedades: f.properties ?? {} }] : [];
  });
}

export async function leerGeojson(http: ClienteHttp, url: string): Promise<Punto[]> {
  return aPuntos((await http.json<FeatureCollection>(url)).features ?? []);
}

/** La API del Ayuntamiento entrega como mucho 500 elementos por petición. */
export async function leerGeojsonPaginado(http: ClienteHttp, url: string): Promise<Punto[]> {
  const todas: Feature[] = [];
  for (let inicio = 0; inicio < MAXIMO; inicio += POR_PAGINA) {
    const pagina = await http.json<FeatureCollection>(`${url}&rows=${POR_PAGINA}&start=${inicio}`);
    const features = pagina.features ?? [];
    todas.push(...features);
    if (features.length < POR_PAGINA) break;
  }
  return aPuntos(todas);
}
