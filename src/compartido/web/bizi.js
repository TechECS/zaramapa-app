// Bizi (GBFS): lectura de los feeds y disponibilidad de cada estación. Puro, sin Leaflet ni DOM.
// Script clásico cargado antes de assets/mapa/main.js, que pide los feeds y pinta la capa. Tests: scripts/mapa/bizi.test.mjs.
window.ZMBizi = (() => {
  // Índices GBFS que se prueban en orden: primero la v2, después la v3
  const INDICES = Object.freeze(["https://zaragoza.publicbikesystem.net/customer/gbfs/v2/gbfs.json", "https://zaragoza.publicbikesystem.net/customer/gbfs/v3.0/gbfs.json"]);
  // Texto GBFS: en v2 es una cadena; en v3, una lista de traducciones [{ text, language }]
  const texto = v => (Array.isArray(v) ? (v[0] && v[0].text) || "" : v || "");
  // gbfs.json → { nombre del feed: url }. v2 agrupa los feeds por idioma (data.es.feeds); v3 los da en data.feeds.
  function feeds(gbfs) {
    const d = (gbfs && gbfs.data) || {};
    const lista = d.feeds || (d.es || d.en || d[Object.keys(d)[0]] || {}).feeds || [], f = {};
    lista.forEach(x => (f[x.name] = x.url));
    if (!f.station_information || !f.station_status) throw new Error("sin feeds de estaciones");
    return f;
  }
  // station_information + station_status → una entrada por estación con estado. Sin datos de estado, la estación no sale.
  // ok: instalada y prestando bicis (si el feed no lo dice, se da por buena).
  function estaciones(info, status) {
    const por = {};
    ((status && status.data && status.data.stations) || []).forEach(s => (por[s.station_id] = s));
    return (info || []).filter(s => por[s.station_id]).map(s => {
      const x = por[s.station_id];
      return { id: s.station_id, nombre: texto(s.name), lat: s.lat, lon: s.lon,
        bicis: x.num_bikes_available ?? 0, anclajes: x.num_docks_available ?? 0, ok: !!(x.is_installed ?? 1) && !!(x.is_renting ?? 1) };
    });
  }
  // Nivel de bicis para el color del marcador: fuera de servicio, vacía (0), pocas (1–3) o bien (4 o más)
  const nivel = (bicis, ok) => (!ok ? "fuera" : bicis === 0 ? "vacia" : bicis <= 3 ? "pocas" : "bien");
  return Object.freeze({ INDICES, texto, feeds, estaciones, nivel });
})();
