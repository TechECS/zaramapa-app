import type { FeatureCollection, MultiLineString, Point } from "geojson";
import type { Elemento } from "../../dominio/capa";
import { COLOR } from "../../marca/tema";
import { estiloEtiqueta, partesMarcador } from "./marcadores";

function propiedades({ id, marcador, etiqueta, cantidad }: Elemento, destacado?: string) {
  const base = { elemento: id, cantidad: cantidad ?? 0 };
  if (!etiqueta) return { ...base, marcador };
  const { icono, tono } = partesMarcador(marcador);
  return {
    ...base,
    etiqueta: etiqueta.texto,
    prioridad: etiqueta.prioridad,
    fondo: `etiqueta-${marcador}${id === destacado ? "-destacada" : ""}`,
    destacado: id === destacado,
    ...estiloEtiqueta(icono)?.tonos[tono],
  };
}

export const puntos = (
  elementos: readonly Elemento[],
  destacado?: string,
): FeatureCollection<Point> => ({
  type: "FeatureCollection",
  features: elementos.map((e) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [e.lng, e.lat] },
    properties: propiedades(e, destacado),
  })),
});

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
