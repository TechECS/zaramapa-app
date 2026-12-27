import { ContenidoWeb } from "../src/datos/contenidoWeb";
import { formas } from "../src/interfaz/mapa/geojson";
import { GLIFOS } from "../src/interfaz/mapa/marcadores.generado";
import { coleccion, httpFalso, punto } from "./apoyo";

const WEB = "https://pruebas.example";

const infografia = (cambios: object = {}) => ({
  titulo: "Los puentes",
  url: "/infografias/puentes/",
  imagen: "/infografias/puentes.png",
  fecha: "2027-01-01",
  ...cambios,
});

test("mientras la web no publique contenido.json, no hay infografías", async () => {
  expect(await new ContenidoWeb(httpFalso({}), WEB).publicado()).toEqual({
    infografias: [],
    capas: [],
  });
});

test("un fallo del servidor no se confunde con que no haya infografías", async () => {
  const http = httpFalso({ contenido: new Error("no hay conexión con el servidor") });
  await expect(new ContenidoWeb(http, WEB).publicado()).rejects.toThrow("conexión");
});

test("ordena por fecha y descarta lo incompleto o de otra web", async () => {
  const http = httpFalso({
    contenido: {
      infografias: [
        infografia(),
        infografia({ titulo: "Nueva", url: "/infografias/b/", fecha: "2027-02-01" }),
        infografia({ url: "https://otra.example/x" }),
        infografia({ titulo: "" }),
        null,
      ],
    },
  });
  const { infografias: lista } = await new ContenidoWeb(http, WEB).publicado();
  expect(lista.map((i) => i.titulo)).toEqual(["Nueva", "Los puentes"]);
  expect(lista[0]!.url).toBe(`${WEB}/infografias/b/`);
  expect(http.pedidas).toEqual([`${WEB}/contenido.json`]);
});

test("lee el post con su figura y el mapa que abre", async () => {
  const http = httpFalso({
    contenido: {
      infografias: [
        infografia({
          tema: "Movilidad",
          cuerpo: "Un **dato**.",
          figura: {
            imagen: "/infografias/puentes.webp",
            ancho: 100,
            alto: 200,
            alt: "Mapa",
            vector: "https://otra.example/a.svg",
          },
          videos: [
            { id: "abcdefghij1", titulo: "Primero" },
            { id: 'x" onload="', titulo: "Id no válido" },
            { id: "abcdefghij2" },
            null,
          ],
          mapa: "capas=bizi,motos&vista=41.65,-0.88,13",
        }),
        infografia({ url: "/infografias/solo-web/" }),
        infografia({ url: "/infografias/sin-videos/", cuerpo: "Texto." }),
      ],
    },
  });
  const { infografias } = await new ContenidoWeb(http, WEB).publicado();
  expect(infografias[0]!.post).toMatchObject({
    tema: "Movilidad",
    figura: {
      imagen: `${WEB}/infografias/puentes.webp`,
      proporcion: 0.5,
      descripcion: "Mapa",
      vector: undefined,
    },
    videos: [{ id: "abcdefghij1", titulo: "Primero" }],
    mapa: { capas: ["bizi", "motos"], encuadre: { centro: { lat: 41.65, lng: -0.88 }, zoom: 12 } },
  });
  expect(infografias[1]!.post).toBeUndefined();
  expect(infografias[2]!.post!.videos).toEqual([]);
});

test("una capa de Explorar trae en los datos el aspecto y la ficha de cada elemento", async () => {
  const zona = {
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [-1, 41],
          [-0.8, 41],
          [-0.8, 41.4],
          [-1, 41],
        ],
      ],
    },
    properties: {
      titulo: "Zona",
      color: "#E05A36",
      filas: [
        ["Superficie", "3 ha"],
        ["Nada", ""],
      ],
    },
  };
  const http = httpFalso({
    contenido: {
      capas: [
        { clave: "zonas", nombre: "Zonas", icono: "no-existe", datos: "/data/app/zonas.geojson" },
        { clave: "ajena", nombre: "Ajena", datos: "https://otra.example/a.geojson" },
      ],
    },
    "zonas.geojson": coleccion(zona, punto({ titulo: "Sin color" })),
  });
  const { capas } = await new ContenidoWeb(http, WEB).publicado();
  expect(capas.map((c) => [c.clave, c.icono])).toEqual([["zonas", "map"]]);
  const { elementos } = await capas[0]!.cargar();
  expect(elementos).toHaveLength(1);
  expect(elementos[0]).toMatchObject({
    titulo: "Zona",
    lat: 41.2,
    lng: -0.9,
    bloques: [{ tipo: "filas", filas: [{ etiqueta: "Superficie", valor: "3 ha" }] }],
    forma: { color: "#E05A36", borde: "#E05A36", grosor: 2 },
  });
});

test("un punto de Explorar puede llevar icono y enlace, y una línea, ser discontinua", async () => {
  const sitio = {
    titulo: "Sitio",
    color: "#1D233D",
    icono: "flag",
    enlace: { texto: "Ficha", url: "https://otra.example/1" },
  };
  const linea = {
    ...punto({ titulo: "Línea", color: "#C4421F", trazo: [10, 7], enlace: { texto: "x" } }),
    geometry: {
      type: "LineString",
      coordinates: [
        [-0.88, 41.65],
        [-0.87, 41.65],
      ],
    },
  };
  const http = httpFalso({
    contenido: { capas: [{ clave: "h", nombre: "Ejemplo", datos: "/data/app/h.geojson" }] },
    "h.geojson": coleccion(punto(sitio), linea),
  });
  const { capas } = await new ContenidoWeb(http, WEB).publicado();
  const { elementos } = await capas[0]!.cargar();
  expect(elementos[0]).toMatchObject({ marcador: "flag-amarillo", enlaces: [{ texto: "Ficha" }] });
  expect(elementos[1]!.enlaces).toEqual([]);
  const [delPunto, deLaLinea] = formas(elementos).features.map((f) => f.properties);
  expect(GLIFOS).toHaveProperty([delPunto!.glifo]);
  expect(delPunto!.glifo).toBe("glifo-flag-blanco");
  expect(deLaLinea).toMatchObject({ clase: "LineString", discontinua: "10,7" });
});
