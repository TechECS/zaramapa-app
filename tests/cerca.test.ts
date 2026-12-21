import { cercaDe } from "../src/aplicacion/cerca";
import { distancia, distanciaLegible } from "../src/dominio/geografia";
import { elemento } from "./apoyo";

const PILAR = { lat: 41.6567, lng: -0.8784 };

test("distancia: del Pilar a la Aljafería hay algo más de 1,5 km", () => {
  const metros = distancia(PILAR, { lat: 41.6564, lng: -0.8971 });
  expect(metros).toBeGreaterThan(1500);
  expect(metros).toBeLessThan(1600);
});

test("distanciaLegible redondea a decenas y pasa a km", () => {
  expect(distanciaLegible(123)).toBe("120 m");
  expect(distanciaLegible(1540)).toBe("1,5 km");
});

test("cercaDe respeta el radio, ordena y da como mucho tres por capa", () => {
  const a = (n: number) => elemento(`a${n}`, PILAR.lat + n * 0.001, PILAR.lng);
  const lista = cercaDe(
    PILAR,
    { a: [a(4), a(2), a(1), a(3), a(20)], b: [elemento("b", 41.6582, PILAR.lng)] },
    500,
  );
  expect(lista.map((c) => c.elemento.id)).toEqual(["a1", "b", "a2", "a3"]);
});
