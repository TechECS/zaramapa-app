import { CatalogoCapas } from "../src/aplicacion/catalogoCapas";
import { GestorCapas } from "../src/aplicacion/gestorCapas";
import type { Capa, ResultadoCapa } from "../src/dominio/capa";
import { AlmacenMemoria, capaFalsa, elemento } from "./apoyo";

function preparar(capas: Capa[], iniciales: string[] = [], almacen = new AlmacenMemoria()) {
  const reloj = { ahora: 1000 };
  const gestor = new GestorCapas(new CatalogoCapas(capas), almacen, iniciales, () => reloj.ahora);
  return { gestor, almacen, reloj };
}

test("el catálogo no admite dos capas con la misma clave", () => {
  expect(() => new CatalogoCapas([capaFalsa("a"), capaFalsa("a")])).toThrow("repetida");
});

test("la primera vez enciende y carga las capas iniciales", async () => {
  const { gestor } = preparar([capaFalsa("a"), capaFalsa("b")], ["a"]);
  await gestor.iniciar();
  expect(gestor.leer().activas).toEqual(["a"]);
  expect(gestor.leer().capas.a).toMatchObject({ fase: "lista", elementos: [{ id: "a-1" }] });
  expect(gestor.leer().capas.b).toBeUndefined();
});

test("recuerda la selección y descarta capas que ya no existen", async () => {
  const almacen = new AlmacenMemoria();
  almacen.datos.set("capas", { activas: ["b", "retirada"], opciones: {} });
  const { gestor } = preparar([capaFalsa("a"), capaFalsa("b")], ["a"], almacen);
  await gestor.iniciar();
  expect(gestor.leer().activas).toEqual(["b"]);
  await gestor.alternar("b");
  expect(almacen.datos.get("capas")).toEqual({ activas: [], opciones: {} });
});

test("solo vuelve a pedir los datos caducados", async () => {
  const cargar = jest.fn(async () => ({ elementos: [elemento("x")] }));
  const { gestor, reloj } = preparar([capaFalsa("a", { cargar, refresco: 500 })], ["a"]);
  await gestor.iniciar();
  await gestor.refrescarCaducadas();
  expect(cargar).toHaveBeenCalledTimes(1);
  reloj.ahora += 501;
  await gestor.refrescarCaducadas();
  expect(cargar).toHaveBeenCalledTimes(2);
});

test("dos avisos a la vez hacen una sola petición", async () => {
  const cargar = jest.fn(async () => ({ elementos: [] }));
  const { gestor } = preparar([capaFalsa("a", { cargar })]);
  await Promise.all([gestor.asegurar("a"), gestor.asegurar("a")]);
  expect(cargar).toHaveBeenCalledTimes(1);
});

test("si falla un refresco se conserva lo que ya se veía", async () => {
  const cargar = jest
    .fn<Promise<ResultadoCapa>, []>()
    .mockResolvedValueOnce({ elementos: [elemento("x")] })
    .mockRejectedValueOnce(new Error("sin red"));
  const { gestor, reloj } = preparar([capaFalsa("a", { cargar, refresco: 1 })], ["a"]);
  await gestor.iniciar();
  reloj.ahora += 10;
  await gestor.refrescarCaducadas();
  expect(gestor.leer().capas.a).toMatchObject({
    fase: "error",
    error: "sin red",
    elementos: [{ id: "x" }],
  });
});

test("si se cambia de opción antes de terminar, gana la última elegida", async () => {
  const pendientes: Record<string, (r: ResultadoCapa) => void> = {};
  const cargar = (opcion?: string) =>
    new Promise<ResultadoCapa>((resolver) => (pendientes[opcion!] = resolver));
  const opciones = [
    { clave: "1", nombre: "Uno" },
    { clave: "2", nombre: "Dos" },
  ];
  const { gestor } = preparar([capaFalsa("a", { cargar, opciones })]);
  const primera = gestor.asegurar("a");
  const segunda = gestor.elegirOpcion("a", "2");
  pendientes["2"]!({ elementos: [elemento("dos")] });
  pendientes["1"]!({ elementos: [elemento("uno")] });
  await Promise.all([primera, segunda]);
  expect(gestor.leer().capas.a).toMatchObject({ opcion: "2", elementos: [{ id: "dos" }] });
});

test("lo incompleto se vuelve a pedir pronto, sin esperar al refresco normal", async () => {
  const cargar = jest.fn(async () => ({ elementos: [], incompleto: true }));
  const { gestor, reloj } = preparar([capaFalsa("a", { cargar, refresco: 1_000_000 })], ["a"]);
  await gestor.iniciar();
  reloj.ahora += 90_001;
  await gestor.refrescarCaducadas();
  expect(cargar).toHaveBeenCalledTimes(2);
});

test("enseñar las capas de un post no cambia las que se recuerdan", async () => {
  const { gestor, almacen } = preparar([capaFalsa("a"), capaFalsa("b")], ["a"]);
  await gestor.iniciar();
  await gestor.alternar("a");
  await gestor.alternar("a");
  await gestor.mostrarSolo(["b", "desconocida"]);
  expect(gestor.leer().activas).toEqual(["b"]);
  expect(gestor.leer().capas.b?.fase).toBe("lista");
  expect(almacen.datos.get("capas")).toMatchObject({ activas: ["a"] });
});
