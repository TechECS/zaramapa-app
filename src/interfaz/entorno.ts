import Constants from "expo-constants";
import { COLOR } from "../marca/tema";

export const esPruebas = Constants.expoConfig?.extra?.entorno !== "produccion";
export const version = Constants.expoConfig?.version ?? "";

/** Lo que cambia entre la app de pruebas y la de producción, como en la web. */
export const ACENTO = esPruebas ? COLOR.amarillo : COLOR.naranja;
