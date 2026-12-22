import Constants from "expo-constants";
import produccion from "../../configuracion/produccion.json";
import pruebas from "../../configuracion/pruebas.json";
import type { Configuracion } from "../dominio/configuracion";
import { COLOR } from "../marca/tema";

export const esPruebas = Constants.expoConfig?.extra?.entorno !== "produccion";
/** Web del entorno de esta app: la de pruebas lee la de pruebas, y la definitiva, la de producción. */
export const web: string = Constants.expoConfig?.extra?.web ?? "https://www.zaramapa.es";
/** Dónde se lee la configuración que se cambia sin reinstalar la app. */
export const urlConfiguracion: string = Constants.expoConfig?.extra?.configuracion ?? "";
/** La que había al compilar: se usa hasta recibir la publicada. */
export const configuracionIncluida: Configuracion = esPruebas ? pruebas : produccion;
export const compilacion = Constants.expoConfig?.android?.versionCode ?? 0;
export const version = Constants.expoConfig?.version ?? "";

/** Lo que cambia entre la app de pruebas y la de producción, como en la web. */
export const ACENTO = esPruebas ? COLOR.amarillo : COLOR.naranja;
