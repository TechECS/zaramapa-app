import type { ImageSourcePropType } from "react-native";
import { trazoSobre, type NombreIcono } from "../../marca/glifos";
import { COLOR } from "../../marca/tema";
import { ETIQUETAS, MARCADORES } from "./marcadores.generado";

export const NOMBRES_MARCADORES = Object.keys(MARCADORES);

export const imagenMarcador = (nombre: string): ImageSourcePropType =>
  (MARCADORES as Record<string, number>)[nombre] ?? MARCADORES["warn-amarillo"];

export type NombreColor = keyof typeof COLOR;

/** Separa `<icono>-<color>`, el nombre con el que las capas eligen su marcador. */
export function partesMarcador(marcador: string) {
  const corte = marcador.indexOf("-");
  const icono = marcador.slice(0, corte) as NombreIcono;
  const tono = marcador.slice(corte + 1) as NombreColor;
  const fondo = COLOR[tono];
  return { icono, tono, fondo, trazo: trazoSobre(fondo) };
}

/** Glifo que se lee bien sobre ese fondo, de los de `GLIFOS`. */
export const nombreGlifo = (icono: NombreIcono, fondo: string) =>
  `glifo-${icono}-${trazoSobre(fondo) === COLOR.marino ? "marino" : "blanco"}`;

export interface EstiloEtiqueta {
  ancla: "bottom" | "center";
  letra: string;
  texto: { x: number; y: number };
  tonos: Partial<Record<NombreColor, { escala: number; opacidad: number; color: string }>>;
}

export const estiloEtiqueta = (icono: string): EstiloEtiqueta | undefined =>
  (ETIQUETAS as Record<string, EstiloEtiqueta>)[icono];
