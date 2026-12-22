import produccion from "../configuracion/produccion.json";
import pruebas from "../configuracion/pruebas.json";
import entornos from "../entornos.json";
import { GestorConfiguracion } from "../src/aplicacion/gestorConfiguracion";
import { crearServicios } from "../src/composicion";
import { ClienteFetch } from "../src/datos/clienteHttp";
import { ConfiguracionRemota } from "../src/datos/configuracionRemota";
import {
  esperaMs,
  estaEncendida,
  leerConfiguracion,
  SECCIONES_APAGABLES,
} from "../src/dominio/configuracion";
import { AlmacenMemoria, CONFIGURACION, httpFalso } from "./apoyo";

describe.each(Object.entries({ pruebas, produccion }))("configuracion/%s.json", (_, archivo) => {
  test("es válida y no le falta ni le sobra nada", () => {
    expect(leerConfiguracion(archivo, CONFIGURACION)).toEqual(archivo);
  });

  test("solo nombra capas y secciones que existen", () => {
    const capas = crearServicios()
      .catalogo.todas()
      .map((c) => c.clave);
    const { alAbrir, apagadas } = archivo.capas;
    const nombradas = [...alAbrir, ...apagadas, ...Object.keys(archivo.esperaSegundos.porCapa)];
    expect(nombradas.filter((c) => !capas.includes(c))).toEqual([]);
    const secciones: string[] = archivo.secciones.apagadas;
    expect(secciones.filter((s) => !SECCIONES_APAGABLES.includes(s))).toEqual([]);
  });
});

test("lo que falta sale de la incluida y lo desconocido se ignora", () => {
  const recibida = { capas: { apagadas: ["b"], futura: 1 }, otra: {} };
  expect(leerConfiguracion(recibida, CONFIGURACION)).toEqual({
    ...CONFIGURACION,
    capas: { alAbrir: ["a"], apagadas: ["b"] },
  });
});

test.each([
  ["un texto", "hola"],
  ["una lista", []],
  ["un apartado que no es objeto", { capas: ["a"] }],
  ["capas que no son una lista", { capas: { alAbrir: "a" } }],
  ["una espera demasiado corta", { esperaSegundos: { general: 0 } }],
  ["una espera demasiado larga", { esperaSegundos: { porCapa: { a: 600 } } }],
  ["una compilación con decimales", { version: { recomendada: 1.5 } }],
  ["una descarga sin https", { version: { descarga: "http://pruebas.example" } }],
])("se rechaza entera con %s", (_, recibida) => {
  expect(() => leerConfiguracion(recibida, CONFIGURACION)).toThrow(/configuración/i);
});

test("cada capa puede tener su espera; el resto usa la general", () => {
  expect(esperaMs(CONFIGURACION, "a")).toBe(40_000);
  expect(esperaMs(CONFIGURACION, "b")).toBe(20_000);
  expect(esperaMs(CONFIGURACION)).toBe(20_000);
});

test("el mapa y «Más» no se pueden apagar", () => {
  const configuracion = { ...CONFIGURACION, secciones: { apagadas: ["mapa", "mas", "cerca"] } };
  expect(["mapa", "mas", "cerca"].map((s) => estaEncendida(configuracion, s))).toEqual([
    true,
    true,
    false,
  ]);
});

function preparar(publicada: () => Promise<unknown>, almacen = new AlmacenMemoria(), margen = 50) {
  const reloj = { ahora: 0 };
  const gestor = new GestorConfiguracion(
    { publicada },
    almacen,
    CONFIGURACION,
    () => reloj.ahora,
    margen,
  );
  return { gestor, almacen, reloj };
}
const abrirCapas = (...alAbrir: string[]) => ({ capas: { alAbrir } });

test("al abrir usa la publicada y la guarda para cuando no haya conexión", async () => {
  const { gestor, almacen } = preparar(async () => abrirCapas("nueva"));
  await gestor.iniciar();
  expect(gestor.leer().capas.alAbrir).toEqual(["nueva"]);

  const sinRed = preparar(() => Promise.reject(new Error("sin red")), almacen).gestor;
  await sinRed.iniciar();
  expect(sinRed.leer().capas.alAbrir).toEqual(["nueva"]);
});

test("una publicada con un error no sustituye a la última buena", async () => {
  const publicada = jest.fn(async (): Promise<unknown> => abrirCapas("buena"));
  const { gestor, reloj, almacen } = preparar(publicada);
  await gestor.iniciar();
  publicada.mockResolvedValue({ capas: { alAbrir: 7 } });
  reloj.ahora += 5 * 60_000;
  await gestor.actualizar();
  expect(publicada).toHaveBeenCalledTimes(2);
  expect(gestor.leer().capas.alAbrir).toEqual(["buena"]);
  expect(almacen.datos.get("configuracion")).toMatchObject(abrirCapas("buena"));
});

test("si tarda no retrasa la apertura, y se aplica al llegar", async () => {
  let responder: (json: unknown) => void = () => undefined;
  const { gestor } = preparar(() => new Promise((r) => (responder = r)), undefined, 1);
  await gestor.iniciar();
  expect(gestor.leer()).toBe(CONFIGURACION);
  const aviso = new Promise<void>((avisar) => gestor.suscribir(avisar));
  responder(abrirCapas("tardía"));
  await aviso;
  expect(gestor.leer().capas.alAbrir).toEqual(["tardía"]);
});

test("no vuelve a preguntar hasta pasados cinco minutos", async () => {
  const publicada = jest.fn(async () => ({}));
  const { gestor, reloj } = preparar(publicada);
  await gestor.iniciar();
  reloj.ahora += 5 * 60_000 - 1;
  await gestor.actualizar();
  expect(publicada).toHaveBeenCalledTimes(1);
  reloj.ahora += 1;
  await gestor.actualizar();
  expect(publicada).toHaveBeenCalledTimes(2);
});

test("la app de cada entorno lee su archivo", async () => {
  expect(entornos.pruebas.configuracion).toMatch(/\/develop\/configuracion\/pruebas\.json$/);
  expect(entornos.produccion.configuracion).toMatch(/\/develop\/configuracion\/produccion\.json$/);
  const http = httpFalso({ "pruebas.json": pruebas });
  const { configuracion } = entornos.pruebas;
  await expect(new ConfiguracionRemota(http, configuracion).publicada()).resolves.toEqual(pruebas);
});

test("la espera máxima se consulta en cada petición", async () => {
  jest
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      (_, opciones) =>
        new Promise((_resolver, rechazar) =>
          opciones?.signal?.addEventListener("abort", () => rechazar(new Error("cancelada"))),
        ),
    );
  let espera = 10_000;
  const cliente = new ClienteFetch(() => espera);
  espera = 1;
  await expect(cliente.json("https://pruebas.example")).rejects.toThrow("no respondió a tiempo");
});
