// Cámaras de tráfico de la DGT: qué cámaras se muestran y la dirección de su imagen. Puro, sin Leaflet ni DOM.
// Script clásico cargado antes de assets/mapa/main.js, que pinta la capa y carga las imágenes. Tests: scripts/mapa/camaras.test.mjs.
window.ZMCamaras = (() => {
  // Solo imágenes servidas por la DGT, por HTTPS: la copia no puede colar una imagen de otro sitio
  const IMAGEN_OK = /^https:\/\/(etraffic|infocar)\.dgt\.es\//;
  // camaras-dgt.geojson (copia de scripts/actualizar-camaras.mjs) → cámaras con coordenadas e imagen de la DGT
  function camaras(geojson) {
    return ((geojson && geojson.features) || []).map(f => {
      const a = f.properties || {}, [lon, lat] = (f.geometry && f.geometry.coordinates) || [];
      return { lat, lon, road: a.carretera, km: a.pk, dir: a.sentido, url: a.imagen };
    }).filter(c => Number.isFinite(c.lat) && Number.isFinite(c.lon) && IMAGEN_OK.test(c.url || ""));
  }
  // Imagen sin caché: añade t=<momento> para que el navegador pida la foto actual
  const sinCache = (url, t) => url + (url.includes("?") ? "&" : "?") + "t=" + t;
  return Object.freeze({ IMAGEN_OK, camaras, sinCache });
})();
