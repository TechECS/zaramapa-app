import type { StyleSpecification } from "@maplibre/maplibre-react-native";
import { COLOR } from "../../marca/tema";

/** Letra de los grupos del mapa. Las letras del mapa van dentro de la app: las copia `plugins/conGlifos.js`. */
export const LETRA_MAPA = ["InterBold"];

const IGN =
  "https://www.ign.es/wmts/ign-base?service=WMTS&request=GetTile&version=1.0.0&Format=image/png&layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}";
const PNOA =
  "https://www.ign.es/wmts/pnoa-ma?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}";

const conTeselas = (url: string, pintura: object): StyleSpecification => ({
  version: 8,
  glyphs: "asset://glifos/{fontstack}/{range}.pbf",
  sources: { base: { type: "raster", tiles: [url], tileSize: 256, minzoom: 6, maxzoom: 19 } },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": COLOR.arena } },
    { id: "base", type: "raster", source: "base", paint: pintura },
  ],
});

/** Mapas base del Instituto Geográfico Nacional. El callejero va algo más claro para que destaquen las capas. */
export const BASES = {
  mapa: {
    nombre: "Mapa",
    icono: "map",
    atribucion: "Mapa: CC BY 4.0 ign.es",
    estilo: conTeselas(IGN, { "raster-saturation": -0.45, "raster-opacity": 0.85 }),
  },
  satelite: {
    nombre: "Satélite",
    icono: "image",
    atribucion: "PNOA: CC BY 4.0 scne.es",
    estilo: conTeselas(PNOA, {}),
  },
} as const;
export type ClaveBase = keyof typeof BASES;
