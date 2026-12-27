import type { BloqueTexto, Trozo } from "../dominio/infografia";

const TROZO = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(?<=^|[\s(«])\*([^*]+)\*/g;
const FUENTES = /^fuentes$/i;
const FIGURA = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/;

/** Los enlaces van con la dirección entera; los que no llevan a una web se quedan en texto. */
function trozos(linea: string, absoluta: (ruta: string) => string): Trozo[] {
  const salida: Trozo[] = [];
  let fin = 0;
  for (const m of linea.matchAll(TROZO)) {
    if (m.index > fin) salida.push({ texto: linea.slice(fin, m.index) });
    const [todo, enlace, ruta, negrita, cursiva] = m;
    if (enlace) {
      const url = absoluta(ruta!);
      const texto = enlace.replaceAll("*", "");
      salida.push(/^https?:\/\//.test(url) ? { texto, url } : { texto });
    } else if (negrita) salida.push({ texto: negrita, estilo: "negrita" });
    else salida.push({ texto: cursiva!, estilo: "cursiva" });
    fin = m.index + todo.length;
  }
  if (fin < linea.length) salida.push({ texto: linea.slice(fin) });
  return salida;
}

/** El mismo Markdown mínimo que usa la web en sus posts. El HTML suelto se descarta. */
export function leerMarkdown(texto: string, web: string): BloqueTexto[] {
  const absoluta = (ruta: string) => (ruta.startsWith("/") ? web + ruta : ruta);
  const leer = (linea: string) => trozos(linea, absoluta);
  const bloques: BloqueTexto[] = [];
  let parrafo: string[] = [];
  let puntos: Trozo[][] = [];
  let enFuentes = false;
  const cerrar = () => {
    if (parrafo.length) bloques.push({ tipo: "parrafo", trozos: leer(parrafo.join(" ")) });
    if (puntos.length)
      bloques.push({ tipo: "lista", puntos, ...(enFuentes && { referencias: true }) });
    parrafo = [];
    puntos = [];
  };
  for (const linea of texto.split(/\r?\n/).map((l) => l.trim())) {
    const titulo = /^(#{2,3})\s+(.*)/.exec(linea);
    const punto = /^[-*]\s+(.*)/.exec(linea);
    const figura = FIGURA.exec(linea);
    if (punto) {
      if (parrafo.length) cerrar();
      puntos.push(leer(punto[1]!));
    } else if (!linea || linea.startsWith("<")) cerrar();
    else if (titulo) {
      cerrar();
      const nivel = titulo[1]!.length === 2 ? 2 : 3;
      if (nivel === 2) enFuentes = FUENTES.test(titulo[2]!);
      bloques.push({ tipo: "titulo", nivel, trozos: leer(titulo[2]!) });
    } else if (linea.startsWith(">")) {
      cerrar();
      bloques.push({ tipo: "cita", trozos: leer(linea.replace(/^>\s?/, "")) });
    } else if (figura) {
      cerrar();
      const imagen = absoluta(figura[2]!);
      if (imagen.startsWith(`${web}/`))
        bloques.push({
          tipo: "figura",
          figura: { imagen, descripcion: figura[1]!, pie: figura[3] ?? "" },
        });
    } else {
      if (puntos.length) cerrar();
      parrafo.push(linea);
    }
  }
  cerrar();
  return bloques;
}
