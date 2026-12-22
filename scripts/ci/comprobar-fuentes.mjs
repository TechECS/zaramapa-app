// Pregunta a cada servicio que usa la app y resume qué responde. Informa, no bloquea: los servidores de GitHub están fuera
// de España y algún servicio público puede no responder desde allí aunque funcione aquí.
import { appendFileSync, readFileSync } from "node:fs";
import { FUENTES } from "../../src/datos/fuentes.ts";

const ENTORNOS = JSON.parse(readFileSync(new URL("../../entornos.json", import.meta.url), "utf8"));

const hoy = new Date();
const fecha = [hoy.getDate(), hoy.getMonth() + 1, hoy.getFullYear()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");
const TESELA_DEL_CENTRO =
  "https://www.ign.es/wmts/ign-base?service=WMTS&request=GetTile&version=1.0.0&Format=image/png&layer=IGNBaseTodo&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=13&TileRow=3052&TileCol=4076";

const SATELITE_DEL_CENTRO =
  "https://www.ign.es/wmts/pnoa-ma?service=WMTS&request=GetTile&version=1.0.0&Format=image/jpeg&layer=OI.OrthoimageCoverage&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix=13&TileRow=3052&TileCol=4076";

const COMPROBACIONES = {
  "mapa base (IGN)": TESELA_DEL_CENTRO,
  "satélite (PNOA)": SATELITE_DEL_CENTRO,
  "contenido (pruebas)": FUENTES.contenido(ENTORNOS.pruebas.web),
  "contenido (producción)": FUENTES.contenido(ENTORNOS.produccion.web),
  "configuración (pruebas)": ENTORNOS.pruebas.configuracion,
  gasolineras: FUENTES.gasolineras,
  trenes: FUENTES.trenes,
  "estaciones de Renfe": FUENTES.estacionesRenfe,
  "salidas de Cercanías": FUENTES.salidas("04040"),
  parkings: FUENTES.copia("parkings"),
  recarga: FUENTES.copia("recarga"),
  "carga y descarga": FUENTES.copia("carga-descarga"),
  cámaras: FUENTES.copia("camaras-dgt"),
  farmacias: FUENTES.farmacias(fecha, "geojson"),
  "postes de autobús": `${FUENTES.postesBus}&rows=2&start=0`,
  "paradas de tranvía": `${FUENTES.paradasTranvia}&rows=2&start=0`,
  "paradas de tranvía (IDEZar)": FUENTES.paradasTranviaIdezar,
  taxis: `${FUENTES.taxis}&rows=2&start=0`,
  aparcabicis: `${FUENTES.aparcabicis}&rows=2&start=0`,
  motos: `${FUENTES.motos}&rows=2&start=0`,
  incidencias: FUENTES.incidencias,
};

async function comprobar([nombre, url]) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    const cuerpo = await r.arrayBuffer();
    const tipo = r.headers.get("content-type") ?? "";
    const inicio = /json|text/.test(tipo)
      ? new TextDecoder().decode(cuerpo.slice(0, 200)).replace(/\s+/g, " ").replaceAll("|", "/")
      : "";
    return `| ${nombre} | ${r.status} | ${tipo} | ${cuerpo.byteLength} | ${inicio.replaceAll("`", "'")} |`;
  } catch (e) {
    return `| ${nombre} | sin respuesta | ${e.cause?.code ?? e.name} | | |`;
  }
}

const filas = await Promise.all(Object.entries(COMPROBACIONES).map(comprobar));
const tabla = [
  "| Servicio | Estado | Tipo | Bytes | Inicio |",
  "|---|---|---|---|---|",
  ...filas,
].join("\n");
console.log(tabla);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, tabla + "\n");
