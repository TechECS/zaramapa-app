/** Direcciones de los servicios que usa la app, en un solo sitio. */
/** Los datos de las capas son los mismos en los dos entornos: siempre salen de la web de producción. */
const WEB = "https://www.zaramapa.es";
const AYUNTAMIENTO = "https://www.zaragoza.es/sede/servicio";
const URBANISMO = `${AYUNTAMIENTO}/urbanismo-infraestructuras`;
export const INCIDENCIAS_WEB = "https://obraseincidenciaszaragoza.es";

export const FUENTES = {
  /** `web` es la del entorno de la app (`entornos.json`). */
  contenido: (web: string) => `${web}/contenido.json`,
  listaEspera: (web: string) => `${web}/api/lista-espera`,
  copia: (nombre: string) => `${WEB}/assets/datos/${nombre}.geojson`,
  gasolineras: `${WEB}/api/gasolineras`,
  gasolinerasMinisterio:
    "https://energia.serviciosmin.gob.es/ServiciosRestCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/50",
  trenes: `${WEB}/api/renfe/gtfsrt/vehicle_positions.json`,
  estacionesRenfe: `${WEB}/api/renfe/data/estaciones.geojson`,
  salidas: (codigo: string) => `${WEB}/api/cercanias/salidas/${encodeURIComponent(codigo)}`,
  farmacias: (fecha: string, formato: "geojson" | "json") =>
    `${AYUNTAMIENTO}/farmacia.${formato}?srsname=wgs84&tipo=guardia&rows=300&fecha=${fecha}`,
  postesBus: `${URBANISMO}/transporte-urbano/poste-autobus.geojson?srsname=wgs84`,
  tiemposBus: (id: string) =>
    `${URBANISMO}/transporte-urbano/poste-autobus/${encodeURIComponent(id)}.json`,
  paradasTranvia: `${URBANISMO}/transporte-urbano/parada-tranvia.geojson?srsname=wgs84`,
  tiemposTranvia: (id: string) =>
    `${URBANISMO}/transporte-urbano/parada-tranvia/${encodeURIComponent(id)}.json`,
  paradasTranviaIdezar:
    "https://idezar-sig.zaragoza.es/servicios/geoserver/movilidad/wfs?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&typeName=movilidad:MU3_paradas_tranvia&outputFormat=application%2Fjson&srsName=EPSG:4326",
  taxis: `${URBANISMO}/equipamiento/parada-taxi.geojson?srsname=wgs84`,
  aparcabicis: `${URBANISMO}/equipamiento/aparcamiento-bicicleta.geojson?srsname=wgs84`,
  motos: `${URBANISMO}/equipamiento/aparcamiento-moto.geojson?srsname=wgs84`,
  incidencias: `${INCIDENCIAS_WEB}/data/incidencias.json`,
} as const;
