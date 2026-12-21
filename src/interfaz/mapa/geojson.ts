import type { FeatureCollection, MultiLineString, Point } from "geojson";
import type { Elemento } from "../../dominio/capa";
import { COLOR } from "../../marca/tema";

export const puntos = (elementos: readonly Elemento[]): FeatureCollection<Point> => ({
  type: "FeatureCollection",
  features: elementos.map(({ id, lat, lng, marcador, etiqueta }) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [lng, lat] },
    properties: { elemento: id, marcador, etiqueta: etiqueta ?? "" },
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
