import { capaBizi } from "../src/datos/capas/bizi";
import { capaCamaras } from "../src/datos/capas/camaras";
import { capaCercanias } from "../src/datos/capas/cercanias";
import { capaGasolineras } from "../src/datos/capas/gasolineras";
import { capaIncidencias } from "../src/datos/capas/incidencias";
import { capaCargaDescarga, capaParkings, capaRecarga } from "../src/datos/capas/puntosFijos";
import { capaBus, capaTranvia, leerTitulo } from "../src/datos/capas/transporteUrbano";
import { puntos } from "../src/interfaz/mapa/geojson";
import { MARCADORES } from "../src/interfaz/mapa/marcadores.generado";
import { coleccion, elemento, httpFalso, punto } from "./apoyo";

const gasolinera = (id: string, precio: string) => ({
  IDEESS: id,
  Rótulo: "REPSOL",
  Dirección: "AVENIDA MADRID, 1",
  Horario: "L-D: 24H",
  Latitud: "41,65",
  "Longitud (WGS84)": "-0,90",
  "Precio Gasolina 95 E5": precio,
  "Precio Gasoleo A": "",
});

describe("gasolineras", () => {
  const precios = {
    ListaEESSPrecio: [gasolinera("1", "1,399"), gasolinera("2", "1,459"), gasolinera("3", "1,599")],
  };

  test("etiqueta con el precio y señala la más barata", async () => {
    const { elementos, destacado } = await capaGasolineras(
      httpFalso({ "/api/gasolineras": precios }),
    ).cargar();
    expect(elementos.map((e) => e.etiqueta?.texto)).toEqual(["1,39⁹", "1,45⁹", "1,59⁹"]);
    expect(elementos[0]!.titulo).toBe("Repsol");
    expect(elementos[0]!.distintivos).toContainEqual({ texto: "La más barata", tono: "bien" });
    expect(destacado).toMatchObject({ id: "1", dato: "1,399 €/L" });
    for (const { properties: p } of puntos(elementos, destacado!.id).features)
      expect(MARCADORES).toHaveProperty([p!.fondo]);
    expect(elementos[0]!.bloques).toMatchObject([
      { filas: [{ etiqueta: "Gasolina 95", resalte: "bien" }, { etiqueta: "Horario" }] },
    ]);
  });

  test("si la web no responde, pregunta al Ministerio", async () => {
    const http = httpFalso({
      "/api/gasolineras": new Error("caída"),
      "serviciosmin.gob.es": precios,
    });
    expect((await capaGasolineras(http).cargar()).elementos).toHaveLength(3);
  });

  test("sin precios, lo avisa y vuelve a preguntar", async () => {
    const http = httpFalso({ "/api/gasolineras": { ...precios, ZaraMapa: { sinPrecios: true } } });
    const json = jest.spyOn(http, "json");
    const capa = capaGasolineras(http);
    expect(await capa.cargar()).toMatchObject({ incompleto: true });
    await capa.cargar();
    expect(json).toHaveBeenCalledTimes(2);
  });

  test("avisa cuando nadie da precio del combustible elegido", async () => {
    const capa = capaGasolineras(httpFalso({ "/api/gasolineras": precios }));
    const { elementos, aviso } = await capa.cargar("Precio Gasoleo A");
    expect(elementos).toHaveLength(3);
    expect(aviso).toContain("Diésel");
  });
});

test("bizi: prueba el segundo índice y cuenta las bicis libres", async () => {
  const http = httpFalso({
    "v2/gbfs.json": new Error("caída"),
    "v3.0/gbfs.json": {
      data: {
        feeds: [
          { name: "station_information", url: "https://b/info" },
          { name: "station_status", url: "https://b/estado" },
        ],
      },
    },
    "b/info": {
      data: { stations: [{ station_id: "7", name: "Plaza Aragón", lat: 41.6, lon: -0.8 }] },
    },
    "b/estado": {
      data: { stations: [{ station_id: "7", num_bikes_available: 1, num_docks_available: 9 }] },
    },
  });
  const { elementos } = await capaBizi(http).cargar();
  expect(elementos).toMatchObject([
    {
      id: "7",
      etiqueta: { texto: "1" },
      marcador: "bike-amarillo",
      subtitulo: "Bizi · 1 bici libre",
    },
  ]);
});

describe("autobús y tranvía", () => {
  test("leerTitulo separa código, nombre y líneas", () => {
    expect(leerTitulo("(505) Hernán Cortés N.º 6 Líneas: 35, 38")).toEqual({
      codigo: "505",
      nombre: "Hernán Cortés N.º 6",
      lineas: "35, 38",
    });
    expect(leerTitulo("Plaza España").nombre).toBe("Plaza España");
  });

  test("pide los tiempos al abrir una parada", async () => {
    const http = httpFalso({
      "poste-autobus.geojson": coleccion(punto({ id: "tuzsa-505", title: "(505) HERNÁN CORTÉS" })),
      "poste-autobus/tuzsa-505.json": {
        destinos: [{ linea: "35", destino: "PARQUE GOYA.", primero: "5 min.", segundo: "0 min." }],
      },
    });
    const capa = capaBus(http);
    const [parada] = (await capa.cargar()).elementos;
    expect(parada).toMatchObject({ titulo: "Hernán Cortés", subtitulo: "Parada de autobús 505" });
    expect(await capa.detalle!(parada!)).toMatchObject([
      { tipo: "panel", llegadas: [{ linea: "35", tiempos: ["05 min", "Ahora"] }] },
    ]);
  });

  test("tranvía: sin paradas en la API principal usa IDEZar, que no da tiempos", async () => {
    const http = httpFalso({
      "parada-tranvia.geojson": coleccion(),
      idezar: coleccion(punto({ codigo: "101", stop_name: "PLAZA ESPAÑA", lineas: "L1" })),
    });
    const capa = capaTranvia(http);
    const [parada] = (await capa.cargar()).elementos;
    expect(parada!.titulo).toBe("Plaza España");
    expect(await capa.detalle!(parada!)).toEqual([]);
  });
});

describe("cercanías", () => {
  const estaciones = coleccion(
    punto({ CODIGO: 4040, NOMBRE: "Zaragoza Delicias" }, [-0.91, 41.66]),
  );
  const trenes = {
    entity: [
      {
        vehicle: {
          position: { latitude: 41.65, longitude: -0.91 },
          vehicle: { id: "v1", label: "C1-23545-PLATF.(4)" },
          stopId: "4040",
          currentStatus: "STOPPED_AT",
        },
      },
    ],
  };

  test("junta estaciones y trenes", async () => {
    const { elementos } = await capaCercanias(
      httpFalso({ "estaciones.geojson": estaciones, vehicle_positions: trenes }),
    ).cargar();
    expect(elementos.map((e) => e.titulo)).toEqual(["Zaragoza Delicias", "Tren C1"]);
  });

  test("sin posiciones de trenes, quedan las estaciones y un aviso", async () => {
    const { elementos, aviso } = await capaCercanias(
      httpFalso({ "estaciones.geojson": estaciones }),
    ).cargar();
    expect(elementos).toHaveLength(1);
    expect(aviso).toBeTruthy();
  });

  test("falla solo si no hay ni estaciones ni trenes", async () => {
    await expect(capaCercanias(httpFalso({})).cargar()).rejects.toThrow("404");
  });
});

test("incidencias: gira los tramos a [lng, lat] y enlaza al aviso", async () => {
  const http = httpFalso({
    "incidencias.json": {
      fuentes: { DGT: { ok: false } },
      incidencias: [
        {
          id: "zgz-1",
          tipo: "Corte",
          nombre: "Calle Alfonso I",
          lat: 41.65,
          lon: -0.88,
          inicio: "2026-10-06",
          trazado: [
            [
              [41.65, -0.88],
              [41.66, -0.87],
            ],
          ],
        },
        { id: "agua", tipo: "Suministro", lat: 41.65, lon: -0.88 },
      ],
    },
  });
  const { elementos, aviso } = await capaIncidencias(http).cargar();
  expect(aviso).toContain("DGT");
  expect(elementos).toHaveLength(1);
  expect(elementos[0]).toMatchObject({
    marcador: "stop-naranja-oscuro",
    enlaces: [{ url: "https://obraseincidenciaszaragoza.es/#zgz-1" }],
    tramos: {
      lineas: [
        [
          [-0.88, 41.65],
          [-0.87, 41.66],
        ],
      ],
    },
  });
});

test("cámaras: la foto se pide de nuevo cada vez", async () => {
  const imagen = "https://etraffic.dgt.es/camarasEtraffic/58.jpg";
  const capa = capaCamaras(
    httpFalso({ "camaras-dgt": coleccion(punto({ carretera: "A-2", pk: "300.3", imagen })) }),
  );
  const [camara] = (await capa.cargar()).elementos;
  const [bloque] = await capa.detalle!(camara!);
  expect(bloque).toMatchObject({ tipo: "imagen", url: expect.stringMatching(/58\.jpg\?t=\d+$/) });
});

test("puntos fijos: las filas vacías no salen y el marcador cambia con la categoría", async () => {
  const http = httpFalso({
    parkings: coleccion(
      punto({ nombre: "Plaza del Pilar", operador: "Indigo", horario: "", plazas: 359 }),
    ),
    recarga: coleccion(
      punto({ nombre: "Chiprana", op: "Zunder", kw: 94, con: [{ t: "CCS2", n: 4, kw: 94 }] }),
    ),
    "carga-descarga": coleccion(
      punto({ calle_1: "ADOLFO AZNAR", num_calle1: "7", categoria: "Nocturna" }),
    ),
  });
  const [parking] = (await capaParkings(http).cargar()).elementos;
  expect(parking).toMatchObject({
    subtitulo: "Parking · Indigo",
    bloques: [{ tipo: "filas", filas: [{ etiqueta: "Plazas", valor: "359" }] }],
  });
  const [recarga] = (await capaRecarga(http).cargar()).elementos;
  expect(JSON.stringify(recarga!.bloques)).toContain("4 × CCS2 (94 kW)");
  const [carga] = (await capaCargaDescarga(http).cargar()).elementos;
  expect(carga).toMatchObject({ titulo: "Adolfo Aznar, 7", marcador: "truck-marino" });
});

test("las etiquetas con la misma prioridad tienen puestos distintos y la de mayor prioridad va encima", () => {
  const con = (id: string, prioridad: number) => ({
    ...elemento(id),
    marcador: "fuel-cielo",
    etiqueta: { texto: id, prioridad },
  });
  const puestos = puntos([con("a", 2), con("b", 1), con("c", 1)]).features.map(
    (f) => f.properties!.puesto as number,
  );
  expect(new Set(puestos).size).toBe(3);
  expect(puestos[0]).toBe(2);
});
