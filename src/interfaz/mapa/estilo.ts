import type { StyleSpecification } from "@maplibre/maplibre-react-native";
import { COLOR } from "../../marca/tema";

/** Letra de los textos del mapa. Va dentro de la app: la copia `plugins/conGlifos.js`. */
export const LETRA_MAPA = ["InterBold"];

const IGN =
  "https://www.ign.es/wmts/ign-base?service=WMTS&request=GetTile&version=1.0.0&Format=image/png&layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}";
export const ATRIBUCION = "Mapa: CC BY 4.0 ign.es";

/** Mapa base del Instituto Geográfico Nacional, algo más claro para que destaquen las capas. */
export const ESTILO_BASE: StyleSpecification = {
  version: 8,
  glyphs: "asset://glifos/{fontstack}/{range}.pbf",
  sources: {
    ign: { type: "raster", tiles: [IGN], tileSize: 256, minzoom: 6, maxzoom: 19 },
  },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": COLOR.arena } },
    {
      id: "ign",
      type: "raster",
      source: "ign",
      paint: { "raster-saturation": -0.45, "raster-opacity": 0.85 },
    },
  ],
};
