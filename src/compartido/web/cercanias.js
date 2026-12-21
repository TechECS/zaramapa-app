// Cercanías: lectura de los datos de Renfe (posiciones, estaciones) y agrupación de las próximas salidas.
// Puro, sin Leaflet ni DOM. Script clásico cargado antes de assets/mapa/main.js, que pinta la capa y el panel LED.
// Tests: scripts/mapa/cercanias.test.mjs.
window.ZMCercanias = (() => {
  // Estado del tren respecto a su próxima parada (GTFS-RT lo da como texto o como número)
  const ESTADO = Object.freeze({ STOPPED_AT: "Parado en", INCOMING_AT: "Llegando a", IN_TRANSIT_TO: "En camino a", 0: "Llegando a", 1: "Parado en", 2: "En camino a" });
  // GTFS-RT en JSON: acepta camelCase y snake_case
  const pick = (o, a, b) => (o && (o[a] ?? o[b]));
  // Posiciones de los trenes (vehicle_positions) → [{ id, line, trip, platform, stop, status, ts, la, lo }], solo con coordenadas.
  function parseVehiculos(j) {
    return ((j && j.entity) || []).map(e => e.vehicle).filter(Boolean).map(v => {
      const pos = v.position || {}, trip = v.trip || {}, veh = v.vehicle || {}, label = String(veh.label || "");
      const tripId = String(pick(trip, "tripId", "trip_id") || "");
      // etiqueta: "C1-23545-PLATF.(4)" o "C5-23721" (el andén es opcional)
      const m = label.match(/^([A-Z]+\d+[A-Z]?)-(\w+)(?:-PLATF\.\((\w+)\))?/i);
      const lineaTrip = (tripId.match(/([A-Z]+\d+[A-Z]?)$/i) || [])[1]; // "3018D23721C5" -> "C5"
      const la = pos.latitude == null ? NaN : +pos.latitude, lo = pos.longitude == null ? NaN : +pos.longitude;
      return { id: String(veh.id || tripId || label), line: (m && m[1]) || lineaTrip || pick(trip, "routeId", "route_id") || "Cercanías",
        trip: (m && m[2]) || veh.id || tripId, platform: (m && m[3]) || "", stop: String(pick(v, "stopId", "stop_id") ?? "").replace(/_.*$/, ""),
        status: pick(v, "currentStatus", "current_status"), ts: +v.timestamp || 0, la, lo };
    }).filter(t => isFinite(t.la) && isFinite(t.lo) && (t.la || t.lo));
  }
  // estaciones.geojson de Renfe → { código: { name, lat, lon } }. Los nombres de los campos cambian según la versión.
  function estaciones(g) {
    const out = {};
    ((g && g.features) || []).forEach(f => {
      const p = f.properties || {}, keys = Object.keys(p), ck = keys.find(k => /^(cod|codigo|codest|id)/i.test(k)), nk = keys.find(k => /^(nom|name|des)/i.test(k)), c = f.geometry && f.geometry.coordinates;
      const code = String(p[ck]); out[code] = { name: p[nk] || code, lat: c && c[1], lon: c && c[0] };
    });
    return out;
  }
  // Salidas de /api/cercanias/salidas → una lista por línea y destino, ordenadas por el primer tren.
  // Se descartan las que salieron hace más de un minuto.
  function agruparSalidas(salidas, ahora) {
    const filas = new Map();
    (salidas || []).filter(s => s.hora >= ahora - 60000).forEach(s => {
      const k = s.linea + "|" + s.destino; if (!filas.has(k)) filas.set(k, []); filas.get(k).push(s);
    });
    return [...filas.values()].sort((a, b) => a[0].hora - b[0].hora);
  }
  // Cuándo sale: «Ahora», «7 min» o la hora si falta una hora o más
  function cuando(hora, ahora) {
    const m = Math.round((hora - ahora) / 60000);
    return m <= 0 ? "Ahora" : m < 60 ? m + " min" : new Date(hora).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  }
  return Object.freeze({ ESTADO, parseVehiculos, estaciones, agruparSalidas, cuando });
})();
