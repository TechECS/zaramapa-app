import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { archivos } from "../sincronizado.lock.json";
import { MARCADORES } from "../src/interfaz/mapa/marcadores.generado";
import { COLOR } from "../src/marca/tema";

const RAIZ = join(__dirname, "..");

test.each(Object.entries(archivos))(
  "%s es igual que en su repositorio de origen",
  (ruta, huella) => {
    const actual = createHash("sha256")
      .update(readFileSync(join(RAIZ, ruta)))
      .digest("hex");
    expect(actual).toBe(huella);
  },
);

test("los colores del tema son los de tokens.css", () => {
  const css = readFileSync(join(RAIZ, "src/marca/tokens.css"), "utf8");
  for (const [nombre, valor] of Object.entries(COLOR))
    expect(css).toContain(`--zm-${nombre}: ${valor};`);
});

test("cada marcador tiene su imagen", () => {
  for (const nombre of Object.keys(MARCADORES))
    expect(existsSync(join(RAIZ, `assets/marcadores/${nombre}@3x.png`))).toBe(true);
});
