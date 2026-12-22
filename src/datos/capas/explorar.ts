import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { ClienteHttp } from "../../aplicacion/puertos";
import type { Capa, ColorHex, Elemento, Enlace, EntradaLeyenda, Forma } from "../../dominio/capa";
import type { Coordenada } from "../../dominio/geografia";
import { glifo, type NombreIcono } from "../../marca/glifos";
import { cadena, filas } from "../texto";

const ICONO: NombreIcono = "map";

const color = (v: unknown): ColorHex | undefined =>
  /^#[0-9a-f]{6}$/i.test(cadena(v)) ? (cadena(v) as ColorHex) : undefined;
const numero = (v: unknown, defecto: number) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : defecto;
const leerIcono = (v: unknown): NombreIcono | undefined =>
  glifo(cadena(v) as NombreIcono) ? (cadena(v) as NombreIcono) : undefined;
const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

/** Centro del rectángulo que ocupa la geometría. */
function centro(geometria: Geometry): Coordenada | null {
  if (!("coordinates" in geometria)) return null;
  let [oeste, sur, este, norte] = [Infinity, Infinity, -Infinity, -Infinity];
  const recorrer = (c: unknown): void => {
    if (!Array.isArray(c)) return;
    if (typeof c[0] !== "number") return c.forEach(recorrer);
    oeste = Math.min(oeste, c[0]);
    este = Math.max(este, c[0]);
    sur = Math.min(sur, c[1]);
    norte = Math.max(norte, c[1]);
  };
  recorrer(geometria.coordinates);
  const sitio = { lat: (sur + norte) / 2, lng: (oeste + este) / 2 };
  return Number.isFinite(sitio.lat) && Number.isFinite(sitio.lng) ? sitio : null;
}

function leerDiscontinua(v: unknown): Forma["discontinua"] {
  const [raya, hueco] = lista(v).map((n) => numero(n, 0));
  return raya && hueco ? [raya, hueco] : undefined;
}

function leerEnlaces(v: unknown): Enlace[] {
  const { texto, url } = (v ?? {}) as Record<string, unknown>;
  return cadena(texto) && /^https?:\/\//.test(cadena(url))
    ? [{ texto: cadena(texto), url: cadena(url), icono: "arrow" }]
    : [];
}

function leerElemento(f: Feature, id: string, icono: NombreIcono): Elemento[] {
  const p = f.properties ?? {};
  const relleno = color(p.color);
  const titulo = cadena(p.titulo);
  const sitio = f.geometry && centro(f.geometry);
  if (!relleno || !titulo || !sitio) return [];
  const forma: Forma = {
    geometria: f.geometry,
    color: relleno,
    borde: color(p.borde) ?? relleno,
    opacidad: Math.min(1, numero(p.opacidad, 0.5)),
    grosor: numero(p.grosor, 2),
    radio: numero(p.radio, 8),
    icono: leerIcono(p.icono),
    discontinua: leerDiscontinua(p.trazo),
  };
  const pares = lista(p.filas).flatMap((par): [string, unknown][] =>
    Array.isArray(par) ? [[cadena(par[0]), par[1]]] : [],
  );
  return [
    {
      id,
      ...sitio,
      marcador: `${forma.icono ?? icono}-amarillo`,
      titulo,
      subtitulo: cadena(p.subtitulo),
      bloques: filas(pares),
      enlaces: leerEnlaces(p.enlace),
      forma,
    },
  ];
}

/**
 * Capa de «Explorar Zaragoza» a partir de su descripción en `contenido.json`. El aspecto y la ficha de cada elemento
 * vienen en los datos (docs/contenido.md), así que las capas nuevas no necesitan código. Nulo si está incompleta.
 */
export function crearCapaExplorar(http: ClienteHttp, v: unknown, web: string): Capa | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const [clave, nombre, ruta] = [o.clave, o.nombre, o.datos].map(cadena) as [
    string,
    string,
    string,
  ];
  const datos = ruta.startsWith("/") ? web + ruta : ruta;
  if (!clave || !nombre || !datos.startsWith(`${web}/`)) return null;
  const icono = leerIcono(o.icono) ?? ICONO;
  const leyenda = lista(o.leyenda).flatMap((e): EntradaLeyenda[] => {
    const entrada = (e ?? {}) as Record<string, unknown>;
    const tono = color(entrada.color);
    return tono ? [{ color: tono, texto: cadena(entrada.texto) }] : [];
  });
  return {
    clave,
    nombre,
    icono,
    categoria: "Explorar Zaragoza",
    grupo: cadena(o.grupo) || "Datos de Zaragoza",
    descripcion: cadena(o.descripcion),
    fuente: [o.fuente, o.licencia, o.actualizacion].map(cadena).filter(Boolean).join(". "),
    async cargar() {
      const { features } = await http.json<FeatureCollection>(datos);
      return {
        elementos: lista(features).flatMap((f, i) =>
          leerElemento(f as Feature, `${clave}-${i}`, icono),
        ),
        leyenda,
      };
    },
  };
}
