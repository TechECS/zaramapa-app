import type { FeatureCollection, MultiLineString, Point } from "geojson";
import type { Elemento } from "../../dominio/capa";
import { COLOR } from "../../marca/tema";
import { estiloEtiqueta, partesMarcador } from "./marcadores";

/**
 * Puesto de cada etiqueta, de la que queda debajo a la que queda encima. No se repite aunque la prioridad sea la misma:
 * con puestos iguales, el mapa dibuja primero todas las pastillas y luego todos los textos, y los precios se pisan.
 */
function puestos(elementos: readonly Elemento[]): Map<string, number> {
  const deAbajoArriba = elementos
    .filter((e) => e.etiqueta)
    .toSorted((a, b) => a.etiqueta!.prioridad - b.etiqueta!.prioridad);
  return new Map(deAbajoArriba.map((e, puesto) => [e.id, puesto]));
}

function propiedades(
  { id, marcador, etiqueta, cantidad }: Elemento,
  puesto: number | undefined,
  destacado?: string,
) {
  const base = { elemento: id, cantidad: cantidad ?? 0 };
  if (!etiqueta) return { ...base, marcador };
  const { icono, tono } = partesMarcador(marcador);
  return {
    ...base,
    etiqueta: etiqueta.texto,
    puesto,
    fondo: `etiqueta-${marcador}${id === destacado ? "-destacada" : ""}`,
    destacado: id === destacado,
    ...estiloEtiqueta(icono)?.tonos[tono],
  };
}

export const puntos = (
  elementos: readonly Elemento[],
  destacado?: string,
): FeatureCollection<Point> => {
  const puesto = puestos(elementos);
  return {
    type: "FeatureCollection",
    features: elementos.map((e) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [e.lng, e.lat] },
      properties: propiedades(e, puesto.get(e.id), destacado),
    })),
  };
};

export const tramos = (elementos: readonly Elemento[]): FeatureCollection<MultiLineString> => ({
  type: "FeatureCollection",
  features: elementos.flatMap((e) =>
    e.tramos
      ? [
          {
            type: "Feature" as const,
            geometry: { type: "MultiLineString" as const, coordinates: e.tramos.lineas },
            properties: { elemento: e.id, color: COLOR[e.tramos.color] },
          },
        ]
      : [],
  ),
});
