import { leerMarkdown } from "../src/datos/markdown";

const WEB = "https://pruebas.example";

test("separa títulos, párrafos, listas, citas y figuras, y descarta el HTML", () => {
  const texto = `Primera línea
y segunda.

## Qué vemos
- Uno
- Dos
<figure>no</figure>
> Una cita

![Foto](/a.jpg "Pie de foto")
![Ajena](https://otra.example/a.jpg)`;
  const bloques = leerMarkdown(texto, WEB);
  expect(bloques.map((b) => b.tipo)).toEqual(["parrafo", "titulo", "lista", "cita", "figura"]);
  expect(bloques[0]).toMatchObject({ trozos: [{ texto: "Primera línea y segunda." }] });
  expect(bloques[4]).toEqual({
    tipo: "figura",
    figura: { imagen: `${WEB}/a.jpg`, descripcion: "Foto", pie: "Pie de foto" },
  });
});

test("solo la lista del apartado Fuentes son referencias", () => {
  const listas = leerMarkdown("- Uno\n\n## Fuentes\n\n- Dos\n\n## Más\n\n- Tres", WEB).filter(
    (b) => b.tipo === "lista",
  );
  expect(listas.map((b) => b.referencias)).toEqual([undefined, true, undefined]);
});

test("reconoce negrita, cursiva y enlaces dentro del texto", () => {
  const [bloque] = leerMarkdown(
    "El **30 %** en *Capas*, 2*3*4, [aquí](/x/) y [no](mailto:a).",
    WEB,
  );
  expect(bloque).toEqual({
    tipo: "parrafo",
    trozos: [
      { texto: "El " },
      { texto: "30 %", estilo: "negrita" },
      { texto: " en " },
      { texto: "Capas", estilo: "cursiva" },
      { texto: ", 2*3*4, " },
      { texto: "aquí", url: `${WEB}/x/` },
      { texto: " y " },
      { texto: "no" },
      { texto: "." },
    ],
  });
});
