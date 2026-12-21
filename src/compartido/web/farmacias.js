// Farmacias de guardia: lectura de los datos del Ayuntamiento, horarios y estado. Puro, sin Leaflet ni DOM.
// Script clásico cargado antes de assets/mapa/main.js, que pinta la capa. Tests: scripts/mapa/farmacias.test.mjs.
window.ZMFarmacias = (() => {
  const firstCoord = c => { while (Array.isArray(c) && Array.isArray(c[0])) c = c[0]; return c; };
  const pad2 = n => String(n).padStart(2, "0");
  const fechaApi = d => pad2(d.getDate()) + "-" + pad2(d.getMonth() + 1) + "-" + d.getFullYear();
  const fechaInput = d => d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  const hm = m => pad2(Math.floor(((m % 1440) + 1440) % 1440 / 60)) + ":" + pad2(((m % 1440) + 1440) % 60);
  // Texto libre del horario -> intervalos [inicio, fin) en minutos desde las 00:00 del día de la guardia (fin puede pasar de 1440).
  // Devuelve null si no se reconoce.
  function parseHorario(texto, fecha) {
    const t = String(texto || "").replace(/_x000d_/gi, " ").replace(/\s+/g, " ");
    const re = /(\d{1,2}):(\d{2})\s*(?:h\.?|horas)?\s*a\s*(\d{1,2}):(\d{2})/g, pares = [];
    let m; while ((m = re.exec(t))) pares.push([+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]]);
    if (!pares.length) return null;
    if (/servicio de urgencia/i.test(t)) { // guardia de mañana (sábados, etc.); en junio, el segundo par
      const p = pares[fecha && fecha.getMonth() === 5 && pares[1] ? 1 : 0];
      return { tipo: "mañana", iv: [p] };
    }
    if (/d[ií]a siguiente/i.test(t)) { const p = pares[0]; return { tipo: "24h", iv: [[p[0], p[1] + 1440]] }; }
    return { tipo: "partido", iv: pares.map(p => (p[1] <= p[0] ? [p[0], p[1] + 1440] : p)) };
  }
  // ¿Abierta en el minuto `min` (desde las 00:00 del día elegido)? iv: intervalos de la guardia ([[s, e]…] o null);
  // off: desplazamiento del día de la guardia (-1440 = la de ayer, 0 = la de hoy). Devuelve estado y próxima apertura.
  function estado(iv, off, min) {
    if (!iv) return { st: "dudo" };
    for (const [s, e] of iv) if (off + s <= min && min < off + e) return { st: "abierta", hasta: off + e };
    const prox = iv.map(([s]) => off + s).filter(s => s > min).sort((a, b) => a - b)[0];
    return { st: "cerrada", abre: prox };
  }
  // Recorre el registro entero (también objetos anidados) y devuelve [ruta, texto] de cada cadena.
  function hojasTexto(o, ruta, out, prof) {
    if (o == null || prof > 4) return out;
    if (typeof o === "string" || typeof o === "number") { out.push([ruta, String(o)]); return out; }
    if (Array.isArray(o)) { o.forEach((v, i) => hojasTexto(v, ruta + "[" + i + "]", out, prof + 1)); return out; }
    if (typeof o === "object") for (const [k, v] of Object.entries(o)) if (k !== "geometry") hojasTexto(v, ruta ? ruta + "." + k : k, out, prof + 1);
    return out;
  }
  // Respuesta del Ayuntamiento (GeoJSON o .json) → lista de farmacias con su horario de guardia ya interpretado (h).
  function normalizar(j, fecha) {
    const filas = !j ? [] : Array.isArray(j.features) ? j.features.map(f => ({ ...(f.properties || {}), geometry: f.geometry })) : (j.result || []);
    return filas.map(p => {
      const hojas = hojasTexto(p, "", [], 0).map(([k, v]) => [k, v.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")]);
      let horarioTxt = "", h = null;
      for (const [k, v] of hojas) { // solo textos que hablen de guardia/turno, para no confundirlos con el horario comercial
        if (!/guardia|abiertas|urgencia|turno/i.test(k + " " + v)) continue;
        const r = parseHorario(v, fecha); if (r) { horarioTxt = v; h = r; break; }
      }
      const g = p.geometry && p.geometry.coordinates ? firstCoord(p.geometry.coordinates) : null;
      const find = re => (hojas.find(([k, v]) => re.test(k) && v.trim()) || [])[1] || "";
      const turno = (horarioTxt.match(/Turno:\s*([\w-]+)/i) || [])[1] || "";
      const sector = (horarioTxt.match(/Sector\s+([^.]*?)(?:\.\s*Turno|$)/i) || [])[1] || "";
      const crudo = JSON.stringify(p, (k, v) => (k === "geometry" ? undefined : v)).slice(0, 1500);
      return { id: String(p.id || p.title || Math.random()), nombre: String(find(/^(title|nombre|name)$/i) || "Farmacia"), tel: find(/tel/i), dir: find(/calle|direcc|address|domicilio/i),
        turno, sector, horarioTxt, lon: g ? g[0] : NaN, lat: g ? g[1] : NaN, h, crudo };
    });
  }
  // Guardias vigentes en el minuto `min` de hoy, con las de ayer (que siguen de madrugada) y las de hoy.
  // Una farmacia puede estar de guardia ayer y hoy: se queda su mejor estado. Las que no tienen coordenadas, fuera.
  function guardias(ayer, hoy, min) {
    const orden = { abierta: 0, dudo: 1, cerrada: 2 }, mejor = new Map();
    for (const [lista, off] of [[ayer, -1440], [hoy, 0]]) for (const f of lista) {
      if (!isFinite(f.lat) || !isFinite(f.lon)) continue;
      const e = estado(f.h && f.h.iv, off, min); e.off = off; const prev = mejor.get(f.id);
      if (!prev || orden[e.st] < orden[prev.e.st]) mejor.set(f.id, { f, e });
    }
    return [...mejor.values()];
  }
  return Object.freeze({ pad2, hm, fechaApi, fechaInput, parseHorario, estado, normalizar, guardias });
})();
