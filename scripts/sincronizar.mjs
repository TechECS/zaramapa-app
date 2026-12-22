// Copia desde la web la lógica que comparte con la app y guarda su huella en sincronizado.lock.json.
//   node scripts/sincronizar.mjs <carpeta de ZaraMapa>
// Las copias no se editan aquí: tests/sincronizado.test.ts falla si alguien las toca. La marca no pasa por aquí: llega sola
// con un PR de TechECS/zaramapa-marca (marca.lock.json).
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const web = process.argv[2];
if (!web) throw new Error("Uso: node scripts/sincronizar.mjs <ZaraMapa>");

const MODULOS = [
  "bizi",
  "camaras",
  "cercanias",
  "farmacias",
  "gasolineras",
  "incidencias",
  "transporte",
];
const archivos = {};
for (const modulo of MODULOS) {
  const destino = `src/compartido/web/${modulo}.js`;
  const salida = join(RAIZ, destino);
  mkdirSync(dirname(salida), { recursive: true });
  copyFileSync(join(web, `public/assets/mapa/${modulo}.js`), salida);
  archivos[destino] = createHash("sha256").update(readFileSync(salida)).digest("hex");
}
const nota = "Copias de TechECS/ZaraMapa: no se editan aquí.";
writeFileSync(
  join(RAIZ, "sincronizado.lock.json"),
  JSON.stringify({ nota, archivos }, null, 2) + "\n",
);
console.log(`${MODULOS.length} archivos sincronizados`);
