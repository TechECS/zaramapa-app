import type { ImageSourcePropType } from "react-native";
import { MARCADORES } from "./marcadores.generado";

export const NOMBRES_MARCADORES = Object.keys(MARCADORES);

export const imagenMarcador = (nombre: string): ImageSourcePropType =>
  (MARCADORES as Record<string, number>)[nombre] ?? MARCADORES["warn-amarillo"];
