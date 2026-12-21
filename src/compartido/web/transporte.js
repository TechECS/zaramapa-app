// Bus y tranvía: lectura de los tiempos de llegada del Ayuntamiento y de las paradas de tranvía de IDEZar.
// Puro, sin Leaflet ni DOM. Script clásico cargado antes de assets/mapa/main.js, que pinta las capas y el panel LED.
// Tests: scripts/mapa/transporte.test.mjs.
window.ZMTransporte = (() => {
  const firstCoord = c => { while (Array.isArray(c) && Array.isArray(c[0])) c = c[0]; return c; };
  // Cualquier valor (texto, lista u objeto anidado) → texto plano
  const plano = v => (Array.isArray(v) ? v.map(plano).join(", ") : v && typeof v === "object" ? Object.values(v).map(plano).join(" ") : String(v ?? ""));
  // «5 min.» → «05 min»; «0 min» → «Ahora»; otro texto («Sin estimación.») se deja sin el punto final
  const formato = t => { const m = /(\d+)\s*min/i.exec(t); if (m) return +m[1] === 0 ? "Ahora" : String(+m[1]).padStart(2, "0") + " min"; return t.replace(/\.$/, "").trim(); };
  const NO_TIEMPO = ["linea", "line", "destino", "destination"];
  // Respuesta de poste-autobus/<id>.json o parada-tranvia/<id>.json → filas { linea, destino, tiempos }.
  // El formato cambia: los destinos vienen en destinos, destinations o estimaciones, y los tiempos en cualquier otro campo.
  // Devuelve null si no hay destinos; «conTiempos» dice si alguna fila trae al menos un tiempo.
  function tiempos(j) {
    const d = (j && (j.destinos || j.destinations || j.estimaciones)) || [];
    if (!Array.isArray(d) || !d.length) return null;
    const filas = d.map(x => ({
      linea: String(x.linea || x.line || "").trim(),
      destino: String(x.destino || x.destination || "").trim().replace(/\.$/, ""),
      tiempos: Object.entries(x).filter(([k, v]) => !NO_TIEMPO.includes(k) && v !== "" && v != null)
        .flatMap(([, v]) => (Array.isArray(v) ? v.map(plano) : [plano(v)])).map(t => t.trim()).filter(Boolean).map(formato)
    }));
    return { filas, conTiempos: filas.some(f => f.tiempos.length) };
  }
  // WFS de IDEZar (paradas de tranvía, una por andén) → GeoJSON con una parada por estación: título y líneas, sin tiempos
  function paradasTranvia(geojson) {
    const vistos = new Set();
    return ((geojson && geojson.features) || []).map(f => {
      const p = f.properties || {}, c = firstCoord(f.geometry && f.geometry.coordinates);
      const k = String(p.codigo || p.stop_name || "").toUpperCase();
      if (!Array.isArray(c) || !isFinite(c[0]) || !isFinite(c[1]) || (k && vistos.has(k))) return null; vistos.add(k);
      return { type: "Feature", geometry: { type: "Point", coordinates: [c[0], c[1]] }, properties: { title: p.stop_name || "Parada de tranvía", lineas: p.lineas || "" } };
    }).filter(Boolean);
  }
  return Object.freeze({ tiempos, paradasTranvia });
})();
