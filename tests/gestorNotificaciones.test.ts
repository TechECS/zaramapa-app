import { GestorNotificaciones } from "../src/aplicacion/gestorNotificaciones";
import { AlmacenMemoria, NotificacionesFalsas, TEMA } from "./apoyo";

const TEMAS = [TEMA, { ...TEMA, clave: "b" }];

function preparar(guardado?: Record<string, boolean>, servicio = new NotificacionesFalsas()) {
  const almacen = new AlmacenMemoria();
  if (guardado) almacen.datos.set("notificaciones", guardado);
  return { almacen, servicio, gestor: new GestorNotificaciones(TEMAS, servicio, almacen) };
}

test("ningún aviso viene activado, y sin elegir no se comunica nada", async () => {
  const { gestor, servicio } = preparar();
  await gestor.iniciar();
  expect(gestor.leer().activos).toEqual([]);
  expect(servicio.ordenes).toEqual([]);
});

test("se activa, se recuerda y se desactiva", async () => {
  const { gestor, servicio, almacen } = preparar();
  await gestor.alternar("a");
  expect(gestor.leer().activos).toEqual(["a"]);
  expect(almacen.datos.get("notificaciones")).toEqual({ a: true });
  await gestor.alternar("a");
  expect(gestor.leer().activos).toEqual([]);
  expect(servicio.ordenes).toEqual(["+a", "-a"]);
});

test("al abrir la app se repite lo elegido, y se olvidan los temas retirados", async () => {
  const { gestor, servicio } = preparar({ a: true, b: false, retirado: true });
  await gestor.iniciar();
  expect(gestor.leer().activos).toEqual(["a"]);
  expect(servicio.ordenes).toEqual(["+a", "-b"]);
});

test("sin permiso no se activa", async () => {
  const { gestor, servicio } = preparar();
  servicio.permiso = false;
  await gestor.alternar("a");
  expect(gestor.leer()).toEqual({ activos: [], permitidas: false });
  expect(servicio.ordenes).toEqual([]);
});

test("avisa si el permiso se quita después en los ajustes", async () => {
  const { gestor, servicio } = preparar({ a: true });
  await gestor.iniciar();
  expect(gestor.leer().permitidas).toBe(true);
  servicio.permiso = false;
  await gestor.revisarPermiso();
  expect(gestor.leer()).toEqual({ activos: ["a"], permitidas: false });
});

test("un fallo al comunicar no cambia lo elegido", async () => {
  const servicio = new NotificacionesFalsas();
  servicio.apuntar = async () => Promise.reject(new Error("sin conexión"));
  const { gestor } = preparar(undefined, servicio);
  await gestor.alternar("a");
  expect(gestor.leer().activos).toEqual(["a"]);
});

test("al tocar una notificación se sabe qué sección abrir; un tema desconocido se ignora", () => {
  const { gestor, servicio } = preparar();
  const alTocar = jest.fn();
  gestor.alTocar(alTocar);
  servicio.tocar("a");
  servicio.tocar("de una versión posterior");
  expect(alTocar).toHaveBeenCalledTimes(1);
  expect(alTocar).toHaveBeenCalledWith(expect.objectContaining({ seccion: "infografias" }));
});
