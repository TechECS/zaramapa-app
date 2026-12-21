// Obras e incidencias (obraseincidenciaszaragoza.es): qué avisos se muestran, su dirección legible y su estado.
// Puro, sin Leaflet ni DOM. Script clásico cargado antes de assets/mapa/main.js, que pide los datos y pinta la capa.
// Tests: scripts/mapa/incidencias.test.mjs.
window.ZMIncidencias = (() => {
  // Fuera del mapa: cortes de suministro (agua), que no afectan al tráfico
  const oculta = i => i.tipo === "Suministro" || /cortes? de agua/i.test(i.detalle || "");
  // Avisos que se pintan: con coordenadas y que afectan al tráfico
  const visibles = j => ((j && j.incidencias) || []).filter(i => isFinite(i.lat) && isFinite(i.lon) && !oculta(i));
  // Fuentes que fallaron en la última actualización del proveedor («Ayuntamiento», «DGT»…)
  const fuentesCaidas = j => Object.entries((j && j.fuentes) || {}).filter(([, v]) => v && v.ok === false).map(([k]) => k);
  // Dirección legible: nombre de la calle que da la fuente («Calle Alcalde Gómez Laguna») y el número del título («…, 22»)
  function direccion(i) {
    if (!i.nombre) return i.titulo || "Incidencia";
    const n = /,\s*(\d+\w?)\s*$/.exec(i.titulo || "");
    return n && n[1] !== "0" ? `${i.nombre}, ${n[1]}` : i.nombre;
  }
  // Estado según las fechas (AAAA-MM-DD) y el día de hoy en Madrid: Programada, Finalizada o En curso
  const estado = (i, hoy) => (i.inicio && i.inicio > hoy ? "Programada" : i.fin && i.fin < hoy ? "Finalizada" : "En curso");
  // Precisión de la ubicación que declara la fuente
  const PRECISION = Object.freeze({ exacta: "ubicación exacta", portal: "ubicación por portal", calle: "ubicación por calle", aprox: "ubicación aproximada" });
  return Object.freeze({ oculta, visibles, fuentesCaidas, direccion, estado, PRECISION });
})();
