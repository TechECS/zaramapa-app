// Genera lo que la app necesita a partir de las copias de la marca: colores, marcadores del mapa, iconos y letra del mapa.
//   npm run recursos
// Se lanza solo al instalar (npm ci) y no se sube al repositorio: un cambio de marca basta con que llegue en sus archivos.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import TinySDF from "@mapbox/tiny-sdf";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { Resvg } from "@resvg/resvg-js";
import { PbfWriter } from "pbf";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const leer = (ruta) => readFileSync(join(RAIZ, ruta), "utf8");
function escribir(ruta, datos) {
  mkdirSync(dirname(join(RAIZ, ruta)), { recursive: true });
  writeFileSync(join(RAIZ, ruta), datos);
}
const aPng = (svg, ancho) =>
  new Resvg(svg, { fitTo: { mode: "width", value: ancho } }).render().asPng();

const contexto = { window: {} };
vm.runInNewContext(leer("src/marca/iconos.js"), contexto);
const { G: GLIFOS, fgDe } = contexto.window.ZMIcons;

const COLOR = Object.fromEntries(
  [...leer("src/marca/tokens.css").matchAll(/--zm-([\w-]+):\s*(#[0-9A-F]{6})/gi)].map((m) => [
    m[1],
    m[2],
  ]),
);

escribir(
  "src/marca/colores.generado.ts",
  `// Generado por scripts/generar-recursos.mjs desde tokens.css: no se edita a mano.\nexport const COLOR = ${JSON.stringify(COLOR, null, 2)} as const;\n`,
);

// ---------- Marcadores: icono y tonos con los que sale en el mapa ----------
const MARCADORES = {
  fuel: ["naranja", "cielo", "amarillo", "naranja-oscuro"],
  plug: ["naranja"],
  truck: ["naranja", "marino", "cielo"],
  parking: ["naranja"],
  camera: ["naranja"],
  stop: ["naranja-oscuro"],
  barrier: ["naranja"],
  warn: ["amarillo"],
  bus: ["marino"],
  tram: ["marino"],
  train: ["marino"],
  station: ["marino"],
  taxi: ["marino"],
  moto: ["marino"],
  bikepark: ["marino"],
  bike: ["cielo", "amarillo", "naranja-oscuro", "gris"],
  pharmacy: ["marino", "amarillo", "gris"],
};
const marcador = (icono, fondo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
<circle cx="16" cy="16" r="15" fill="${COLOR.crema}"/><circle cx="16" cy="16" r="13" fill="${fondo}"/>
<g transform="translate(8 8) scale(.6667)" fill="none" stroke="${fgDe(fondo)}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLIFOS[icono]}</g></svg>`;

const nombres = [];
for (const [icono, tonos] of Object.entries(MARCADORES))
  for (const tono of tonos) {
    const nombre = `${icono}-${tono}`;
    escribir(`assets/marcadores/${nombre}@3x.png`, aPng(marcador(icono, COLOR[tono]), 96));
    nombres.push(nombre);
  }
escribir(
  "src/interfaz/mapa/marcadores.generado.ts",
  `// Generado por scripts/generar-recursos.mjs: no se edita a mano.\nexport const MARCADORES = {\n${nombres
    .map((n) => `  "${n}": require("../../../assets/marcadores/${n}.png"),`)
    .join("\n")}\n} as const;\n`,
);

// ---------- Iconos de la app: producción (marino) y pruebas (amarillo), como en la guía de marca ----------
const simbolo = leer("assets/marca/simbolo.svg");
const [, anchoSimbolo, altoSimbolo] = /viewBox="0 0 (\d+) (\d+)"/.exec(simbolo);
const trazo = simbolo.replace(/<\/?svg[^>]*>/g, "");
function icono(fondo, color, ocupacion) {
  const escala = (1024 * ocupacion) / Number(altoSimbolo);
  const x = (1024 - anchoSimbolo * escala) / 2;
  const y = (1024 - altoSimbolo * escala) / 2;
  const base = fondo ? `<rect width="1024" height="1024" fill="${fondo}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${base}<g transform="translate(${x} ${y}) scale(${escala})">${trazo.replaceAll(COLOR.naranja, color)}</g></svg>`;
}
for (const [entorno, fondo, color] of [
  ["produccion", COLOR.marino, COLOR.naranja],
  ["pruebas", COLOR.amarillo, COLOR.marino],
]) {
  escribir(`assets/marca/icono-${entorno}.png`, aPng(icono(fondo, color, 0.74), 1024));
  escribir(`assets/marca/adaptable-${entorno}.png`, aPng(icono(null, color, 0.52), 1024));
}
// Android solo usa la silueta del icono de las notificaciones: va en blanco y sin fondo
escribir("assets/marca/notificacion.png", aPng(icono(null, COLOR.blanco, 0.9), 96));

const logo = leer("assets/marca/logo-blanco.svg");
const [, anchoLogo, altoLogo] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(logo);
const ALTO_LOGO = 36;
const ANCHO_LOGO = Math.round((ALTO_LOGO * anchoLogo) / altoLogo);
escribir("assets/marca/logo@3x.png", aPng(logo, ANCHO_LOGO * 3));

// ---------- Letra de los textos del mapa (formato de glifos de MapLibre) ----------
// Va dentro de la app para que precios y grupos se lean sin depender de otro servidor.
const FAMILIA = "InterBold";
GlobalFonts.registerFromPath(join(RAIZ, "src/marca/fuentes/Inter_24pt-Bold.ttf"), FAMILIA);
class GlifosSDF extends TinySDF {
  _createCanvas(lado) {
    return createCanvas(lado, lado);
  }
}
const sdf = new GlifosSDF({ fontFamily: `"${FAMILIA}"`, fontSize: 24, buffer: 3, radius: 8 });
const ALTURA_BASE = 27; // desplazamiento vertical que espera MapLibre con letra de 24 px

function rangoDeGlifos(inicio) {
  const pbf = new PbfWriter();
  pbf.writeMessage(1, (_, salida) => {
    salida.writeStringField(1, FAMILIA);
    salida.writeStringField(2, `${inicio}-${inicio + 255}`);
    for (let codigo = Math.max(inicio, 32); codigo < inicio + 256; codigo++) {
      if (codigo >= 127 && codigo < 160) continue;
      const g = sdf.draw(String.fromCharCode(codigo));
      salida.writeMessage(3, (__, m) => {
        m.writeVarintField(1, codigo);
        if (g.glyphWidth && g.glyphHeight) m.writeBytesField(2, new Uint8Array(g.data));
        m.writeVarintField(3, g.glyphWidth);
        m.writeVarintField(4, g.glyphHeight);
        m.writeSVarintField(5, g.glyphLeft);
        m.writeSVarintField(6, g.glyphTop - ALTURA_BASE);
        m.writeVarintField(7, Math.round(g.glyphAdvance));
      });
    }
  });
  return pbf.finish();
}
for (const inicio of [0, 8192])
  escribir(`assets/glifos/${FAMILIA}/${inicio}-${inicio + 255}.pbf`, rangoDeGlifos(inicio));

console.log(`${nombres.length} marcadores, 5 iconos, el logo y 2 rangos de letra`);
