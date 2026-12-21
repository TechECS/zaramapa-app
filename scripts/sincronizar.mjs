// Copia desde los repositorios hermanos lo que la app comparte con ellos y guarda su huella en sincronizado.lock.json.
//   node scripts/sincronizar.mjs <carpeta de ZaraMapa> <carpeta de zaramapa-marca>
// Las copias no se editan aquí: src/compartido/sincronizado.test.ts falla si alguien las toca.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const [web, marca] = process.argv.slice(2);
if (!web || !marca)
  throw new Error("Uso: node scripts/sincronizar.mjs <ZaraMapa> <zaramapa-marca>");

const MODULOS = [
  "bizi",
  "camaras",
  "cercanias",
  "farmacias",
  "gasolineras",
  "incidencias",
  "transporte",
];
const FUENTES = [
  "BricolageGrotesque_48pt-Bold.ttf",
  "BricolageGrotesque_48pt-ExtraBold.ttf",
  "Inter_24pt-Regular.ttf",
  "Inter_24pt-SemiBold.ttf",
  "Inter_24pt-Bold.ttf",
  "OFL-BricolageGrotesque.txt",
  "OFL-Inter.txt",
];

const copias = [
  ...MODULOS.map((m) => [web, `public/assets/mapa/${m}.js`, `src/compartido/web/${m}.js`]),
  ...FUENTES.map((f) => [marca, `brand/infografias/fuentes/${f}`, `src/marca/fuentes/${f}`]),
  [marca, "brand/iconos.js", "src/marca/iconos.js"],
  [marca, "brand/tokens.css", "src/marca/tokens.css"],
  [marca, "brand/logo/zaramapa-logo-horizontal-blanco.svg", "assets/marca/logo-blanco.svg"],
  [marca, "brand/logo/zaramapa-simbolo.svg", "assets/marca/simbolo.svg"],
];

const archivos = {};
for (const [repo, origen, destino] of copias) {
  const salida = join(RAIZ, destino);
  mkdirSync(dirname(salida), { recursive: true });
  copyFileSync(join(repo, origen), salida);
  archivos[destino] = createHash("sha256").update(readFileSync(salida)).digest("hex");
}
const nota = "Copias de TechECS/ZaraMapa y TechECS/zaramapa-marca: no se editan aquí.";
writeFileSync(
  join(RAIZ, "sincronizado.lock.json"),
  JSON.stringify({ nota, archivos }, null, 2) + "\n",
);
console.log(`${copias.length} archivos sincronizados`);
