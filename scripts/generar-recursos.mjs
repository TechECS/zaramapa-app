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
// ---------- Glifos sueltos, para los puntos de Explorar: la web elige el icono y el color de cada uno ----------
const glifos = [];
for (const [icono, trazos] of Object.entries(GLIFOS))
  for (const color of ["marino", "blanco"]) {
    const nombre = `glifo-${icono}-${color}`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${COLOR[color]}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${trazos.replaceAll("currentColor", COLOR[color])}</svg>`;
    escribir(`assets/marcadores/${nombre}@3x.png`, aPng(svg, 72));
    glifos.push(nombre);
  }

// ---------- Etiquetas: pastilla con icono y sitio para un dato corto, que escribe el propio mapa ----------
// Mismas medidas que en la web (.gp y .bizi-mk). Las que usa la interfaz para colocar el texto van a marcadores.generado.ts
const SOMBRA = `<filter id="sombra" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="1" stdDeviation="1.6" flood-color="${COLOR.marino}" flood-opacity=".5"/></filter>`;
const glifo = (icono, x, y, lado, color, grosor = 2.2) =>
  `<g transform="translate(${x} ${y}) scale(${lado / 24})" fill="none" stroke="${color}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round">${GLIFOS[icono]}</g>`;

function guardarEtiqueta(nombre, ancho, alto, dibujo) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}"><defs>${SOMBRA}</defs>${dibujo}</svg>`;
  const opciones = {
    fitTo: { mode: "width", value: ancho * 3 },
    font: {
      fontFiles: [join(RAIZ, "src/marca/fuentes/Inter_24pt-Bold.ttf")],
      loadSystemFonts: false,
      defaultFontFamily: "Inter 24pt",
    },
  };
  escribir(`assets/marcadores/${nombre}@3x.png`, new Resvg(svg, opciones).render().asPng());
  nombres.push(nombre);
}

// Precio: fondo suave, borde del color del tramo y punta hacia el sitio exacto
const PRECIO = { ancho: 62, alto: 24, punta: 5, margen: 5, cartel: 20 };
const TRAMOS = {
  cielo: { fondo: "fondo-bien" },
  amarillo: { fondo: "fondo-atencion", escala: 0.94 },
  "naranja-oscuro": { fondo: "fondo-mal", escala: 0.88, opacidad: 0.75 },
};
function etiquetaPrecio(tono, cartel) {
  const { ancho, alto, punta, margen } = PRECIO;
  const W = (cartel ? 88 : ancho) + margen * 2;
  const arriba = margen + (cartel ? PRECIO.cartel : 0);
  const [x, medio, abajo] = [(W - ancho) / 2, W / 2, arriba + alto];
  const pastilla = `x="${x}" y="${arriba}" width="${ancho}" height="${alto}" rx="12"`;
  const aro = cartel
    ? `<rect x="${x - 1}" y="${arriba - 1}" width="${ancho + 2}" height="${alto + 2}" rx="13" fill="none" stroke="${COLOR.marino}" stroke-width="2"/>
<rect x="${margen}" y="${margen - 2}" width="88" height="17" rx="8.5" fill="${COLOR["naranja-oscuro"]}"/>
<text x="${medio}" y="${margen + 10.1}" font-family="Inter 24pt" font-weight="700" font-size="10" letter-spacing=".3" text-anchor="middle" fill="${COLOR.blanco}">${cartel}</text>`
    : `<rect x="${x + 0.75}" y="${arriba + 0.75}" width="${ancho - 1.5}" height="${alto - 1.5}" rx="11.25" fill="none" stroke="${COLOR[tono]}" stroke-width="1.5"/>`;
  guardarEtiqueta(
    `etiqueta-fuel-${tono}${cartel ? "-destacada" : ""}`,
    W,
    abajo + punta + margen,
    `<g filter="url(#sombra)"><path d="M${medio - 5} ${abajo}h10l-5 ${punta}z" fill="${cartel ? COLOR.marino : COLOR[tono]}"/><rect ${pastilla} fill="${COLOR[TRAMOS[tono].fondo]}"/></g>${aro}
<circle cx="${x + 12}" cy="${arriba + 12}" r="10" fill="${COLOR[tono]}"/>${glifo("fuel", x + 6, arriba + 6, 12, fgDe(COLOR[tono]))}`,
  );
}
for (const tono of Object.keys(TRAMOS)) etiquetaPrecio(tono);
etiquetaPrecio("cielo", "MÁS BARATA");

// Contador (bicis libres, línea del tren): pastilla del color del marcador
const CONTADOR = { ancho: 48, alto: 26, margen: 4 };
const CONTADORES = { bike: ["cielo", "amarillo", "naranja-oscuro", "gris"], train: ["marino"] };
for (const [icono, tonos] of Object.entries(CONTADORES))
  for (const tono of tonos) {
    const { ancho, alto, margen } = CONTADOR;
    const fuera = tono === "gris";
    const fondo = fuera ? COLOR.crema : COLOR[tono];
    const borde = fuera ? `${COLOR.gris}" stroke-dasharray="4 3` : COLOR.crema;
    guardarEtiqueta(
      `etiqueta-${icono}-${tono}`,
      ancho + margen * 2,
      alto + margen * 2,
      `<rect filter="url(#sombra)" x="${margen}" y="${margen}" width="${ancho}" height="${alto}" rx="13" fill="${fondo}"/>
<rect x="${margen + 1}" y="${margen + 1}" width="${ancho - 2}" height="${alto - 2}" rx="12" fill="none" stroke="${borde}" stroke-width="2"/>${glifo(icono, margen + 6, margen + 5, 16, fgDe(fondo), 2)}`,
    );
  }

// Icono suelto que va bajo el número de un grupo
for (const icono of Object.keys(MARCADORES))
  for (const tono of ["marino", "blanco"])
    guardarEtiqueta(`glifo-${icono}-${tono}`, 12, 12, glifo(icono, 0, 0, 12, COLOR[tono], 2.4));

const estilos = (tonos, estilo) => Object.fromEntries(tonos.map((t) => [t, estilo(t)]));
const contador = (icono) => ({
  ancla: "center",
  letra: "InterBold",
  texto: { x: 8, y: 0 },
  tonos: estilos(CONTADORES[icono], (t) => ({
    escala: 1,
    opacidad: 1,
    color: fgDe(t === "gris" ? COLOR.crema : COLOR[t]),
  })),
});
const ETIQUETAS = {
  fuel: {
    ancla: "bottom",
    letra: "BricolageExtraBold",
    texto: { x: 9, y: -(PRECIO.margen + PRECIO.punta + PRECIO.alto / 2) },
    tonos: estilos(Object.keys(TRAMOS), (t) => ({
      escala: TRAMOS[t].escala ?? 1,
      opacidad: TRAMOS[t].opacidad ?? 1,
      color: COLOR.marino,
    })),
  },
  bike: contador("bike"),
  train: contador("train"),
};

const requerir = (lista) =>
  lista.map((n) => `  "${n}": require("../../../assets/marcadores/${n}.png"),`).join("\n");
escribir(
  "src/interfaz/mapa/marcadores.generado.ts",
  `// Generado por scripts/generar-recursos.mjs: no se edita a mano.\nexport const MARCADORES = {\n${requerir(nombres)}\n} as const;\n\n/** De 24 px de lado. */\nexport const GLIFOS = {\n${requerir(glifos)}\n} as const;\n\n/** Cómo se escribe el dato de cada etiqueta. «texto»: su centro respecto al punto que señala, en px. */\nexport const ETIQUETAS = ${JSON.stringify(ETIQUETAS, null, 2)} as const;\n`,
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
const LETRAS_MAPA = {
  InterBold: "Inter_24pt-Bold.ttf",
  BricolageExtraBold: "BricolageGrotesque_48pt-ExtraBold.ttf",
};
class GlifosSDF extends TinySDF {
  _createCanvas(lado) {
    return createCanvas(lado, lado);
  }
}
const ALTURA_BASE = 27; // desplazamiento vertical que espera MapLibre con letra de 24 px
// Cifras voladas (⁰…⁹) para la última de los precios: son las normales, más pequeñas y alineadas arriba
const VOLADAS = new Map([..."⁰¹²³⁴⁵⁶⁷⁸⁹"].map((c, cifra) => [c.codePointAt(0), String(cifra)]));

function rangoDeGlifos(familia, inicio) {
  const tamano = (fontSize) =>
    new GlifosSDF({ fontFamily: `"${familia}"`, fontSize, buffer: 3, radius: 8 });
  const [normal, volada] = [tamano(24), tamano(17)];
  const subida = normal.draw("0").glyphTop - volada.draw("0").glyphTop;
  const pbf = new PbfWriter();
  pbf.writeMessage(1, (_, salida) => {
    salida.writeStringField(1, familia);
    salida.writeStringField(2, `${inicio}-${inicio + 255}`);
    for (let codigo = Math.max(inicio, 32); codigo < inicio + 256; codigo++) {
      if (codigo >= 127 && codigo < 160) continue;
      const cifra = VOLADAS.get(codigo);
      const g = cifra ? volada.draw(cifra) : normal.draw(String.fromCharCode(codigo));
      const arriba = g.glyphTop + (cifra ? subida : 0);
      salida.writeMessage(3, (__, m) => {
        m.writeVarintField(1, codigo);
        if (g.glyphWidth && g.glyphHeight) m.writeBytesField(2, new Uint8Array(g.data));
        m.writeVarintField(3, g.glyphWidth);
        m.writeVarintField(4, g.glyphHeight);
        m.writeSVarintField(5, g.glyphLeft);
        m.writeSVarintField(6, arriba - ALTURA_BASE);
        m.writeVarintField(7, Math.round(g.glyphAdvance));
      });
    }
  });
  return pbf.finish();
}
for (const [familia, archivo] of Object.entries(LETRAS_MAPA)) {
  GlobalFonts.registerFromPath(join(RAIZ, "src/marca/fuentes", archivo), familia);
  for (const inicio of [0, 8192])
    escribir(
      `assets/glifos/${familia}/${inicio}-${inicio + 255}.pbf`,
      rangoDeGlifos(familia, inicio),
    );
}

console.log(`${nombres.length} marcadores, 5 iconos, el logo y la letra del mapa`);
