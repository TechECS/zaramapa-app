// Gasolineras: datos y cálculos puros, sin Leaflet ni DOM. Script clásico cargado antes de assets/mapa/main.js,
// que pinta la capa con ellos. Los tests (scripts/mapa/gasolineras.test.mjs) lo cargan igual, en un contexto aislado.
window.ZMGasolineras = (() => {
  // Combustibles que se pueden elegir: k = campo del Ministerio; n = nombre en pantalla
  const FUELS = Object.freeze([
    { k: "Precio Gasolina 95 E5", n: "Gasolina 95" },
    { k: "Precio Gasoleo A", n: "Diésel" },
    { k: "Precio Gasolina 98 E5", n: "Gasolina 98" },
    { k: "Precio Gasoleo Premium", n: "Diésel premium" }
  ]);
  // Gasolineras que el Ministerio sitúa mal. Clave: IDEESS. «min»: coordenadas (mal) que da el Ministerio; «ok»: ubicación real.
  // Solo se corrige mientras el Ministerio siga dando esas mismas coordenadas: si las arregla, manda la suya.
  const UBICACION = {
    "11519": { min: [41.651444, -0.981111], ok: [41.6348, -0.9857], nota: "Family Energy, junto al CC Plaza Imperial (el Ministerio la pone a 2 km, en Ronda Canal Imperial 8)" }
  };
  const numES = v => parseFloat(String(v || "").replace(",", ".")); // «1,459» → 1.459
  const eur = v => v.toFixed(3).replace(".", ",");                  // 1.459 → «1,459»
  function ubicar(s, la, lo) {
    const c = UBICACION[s["IDEESS"]];
    return c && Math.abs(c.min[0] - la) < 1e-4 && Math.abs(c.min[1] - lo) < 1e-4 ? c.ok : [la, lo];
  }
  // Respuesta del Ministerio o de /api/gasolineras → { sinPrecios, estaciones: [{ s, la, lo }] }, solo las de dentro(la, lo).
  // sinPrecios: el Ministerio no respondió y /api/gasolineras sirvió la copia guardada (solo ubicaciones); si no, null.
  function normalizar(j, dentro) {
    const sinPrecios = j && j.ZaraMapa && j.ZaraMapa.sinPrecios ? j.ZaraMapa : null;
    const estaciones = ((j && j.ListaEESSPrecio) || [])
      .map(s => { const [la, lo] = ubicar(s, numES(s["Latitud"]), numES(s["Longitud (WGS84)"])); return { s, la, lo }; })
      .filter(x => x.la && x.lo && dentro(x.la, x.lo));
    return { sinPrecios, estaciones };
  }
  // Precios del combustible f y sus terciles: t1 = límite de «barato», t2 = de «medio». Sin precios → null.
  function tramos(estaciones, f) {
    const st = estaciones.map(x => ({ ...x, p: numES(x.s[f.k]) })).filter(x => x.p);
    if (!st.length) return null;
    const ps = st.map(x => x.p).sort((a, b) => a - b);
    return { st, t1: ps[Math.floor(ps.length / 3)], t2: ps[Math.floor(ps.length * 2 / 3)] };
  }
  const tramo = (p, t1, t2) => (p <= t1 ? "b" : p <= t2 ? "m" : "c"); // barato, medio, caro
  return Object.freeze({ FUELS, numES, eur, ubicar, normalizar, tramos, tramo });
})();
