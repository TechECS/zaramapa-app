import { ContenidoWeb } from "../src/datos/contenidoWeb";
import { httpFalso } from "./apoyo";

const WEB = "https://pruebas.example";

const infografia = (cambios: object = {}) => ({
  titulo: "Los puentes",
  url: "/infografias/puentes/",
  imagen: "/infografias/puentes.png",
  fecha: "2027-01-01",
  ...cambios,
});

test("mientras la web no publique contenido.json, no hay infografías", async () => {
  expect(await new ContenidoWeb(httpFalso({}), WEB).infografias()).toEqual([]);
});

test("un fallo del servidor no se confunde con que no haya infografías", async () => {
  const http = httpFalso({ contenido: new Error("no hay conexión con el servidor") });
  await expect(new ContenidoWeb(http, WEB).infografias()).rejects.toThrow("conexión");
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
  const lista = await new ContenidoWeb(http, WEB).infografias();
  expect(lista.map((i) => i.titulo)).toEqual(["Nueva", "Los puentes"]);
  expect(lista[0]!.url).toBe(`${WEB}/infografias/b/`);
  expect(http.pedidas).toEqual([`${WEB}/contenido.json`]);
});
