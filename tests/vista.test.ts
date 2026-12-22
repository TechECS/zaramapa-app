import { centroConHueco, enPantalla, haciaFuera, type Vista } from "../src/interfaz/mapa/vista";

const vista: Vista = { centro: { lat: 41.65, lng: -0.88 }, zoom: 12, ancho: 400, alto: 700 };
const margen = { arriba: 130, derecha: 76, abajo: 44, izquierda: 70 };

test("el centro del mapa cae en medio de la pantalla", () => {
  const { x, y } = enPantalla(vista.centro, vista);
  expect(x).toBeCloseTo(200);
  expect(y).toBeCloseTo(350);
});

test("deja un sitio por encima de la ficha", () => {
  const sitio = { lat: 41.66, lng: -0.9 };
  const { x, y } = enPantalla(sitio, { ...vista, centro: centroConHueco(sitio, 12, 150) });
  expect(x).toBeCloseTo(200);
  expect(y).toBeCloseTo(200);
});

test("solo señala lo que queda fuera de la pantalla, desde el borde de su lado", () => {
  expect(haciaFuera(vista.centro, vista, margen)).toBeNull();
  const este = haciaFuera({ lat: 41.65, lng: -0.5 }, vista, margen)!;
  expect(este.x).toBeCloseTo(400 - margen.derecha);
  expect(Math.abs(este.giro)).toBeLessThan(10);
  const norte = haciaFuera({ lat: 41.9, lng: -0.88 }, vista, margen)!;
  expect(norte.y).toBeCloseTo(margen.arriba);
  expect(norte.giro).toBeLessThan(-80);
});
