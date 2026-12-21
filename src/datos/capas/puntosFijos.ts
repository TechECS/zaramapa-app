import type { ClienteHttp } from "../../aplicacion/puertos";
import type { Capa, Elemento } from "../../dominio/capa";
import { FUENTES } from "../fuentes";
import { leerGeojson, leerGeojsonPaginado, type Propiedades, type Punto } from "../geojson";
import { cadena, filas, nombrePropio } from "../texto";

type Contenido = Omit<Elemento, "id" | "lat" | "lng" | "marcador"> & { marcador?: string };

interface Definicion extends Omit<Capa, "cargar" | "detalle"> {
  marcador: string;
  leer(http: ClienteHttp): Promise<Punto[]>;
  describir(p: Propiedades): Contenido;
}

/** Capas que solo cambian en de dónde salen los puntos y en cómo se describe cada uno. */
const crear =
  ({ marcador, leer, describir, ...capa }: Definicion) =>
  (http: ClienteHttp): Capa => ({
    ...capa,
    async cargar() {
      const puntos = await leer(http);
      return {
        elementos: puntos.map(({ lat, lng, propiedades }, i) => ({
          id: cadena(propiedades.id) || `${capa.clave}-${i}`,
          lat,
          lng,
          marcador,
          ...describir(propiedades),
        })),
      };
    },
  });

const copia = (nombre: string) => (http: ClienteHttp) => leerGeojson(http, FUENTES.copia(nombre));
const municipal = (url: string) => (http: ClienteHttp) => leerGeojsonPaginado(http, url);
const lista = (...partes: unknown[]) => partes.map(cadena).filter(Boolean).join(", ");

export const capaParkings = crear({
  clave: "parkings",
  nombre: "Parkings",
  icono: "parking",
  categoria: "Tráfico y aparcamiento",
  fuente: "Ayuntamiento de Zaragoza (IDEZar) y OpenStreetMap (ODbL)",
  enCerca: true,
  marcador: "parking-naranja",
  leer: copia("parkings"),
  describir: (p) => ({
    titulo: cadena(p.nombre) || "Parking",
    subtitulo: p.operador ? `Parking · ${cadena(p.operador)}` : "Parking público",
    bloques: filas([
      ["Dirección", p.dir],
      ["Plazas", p.plazas],
      ["Tipo", p.tipo],
      ["Horario", p.horario],
    ]),
  }),
});

function velocidad(kw: number): string {
  if (kw >= 150) return "ultrarrápida";
  if (kw >= 50) return "rápida";
  return kw >= 22 ? "semirrápida" : "lenta";
}
interface Conector {
  t: string;
  n: number;
  kw?: number;
}

export const capaRecarga = crear({
  clave: "recarga",
  nombre: "Recarga eléctrica",
  icono: "plug",
  categoria: "Tráfico y aparcamiento",
  fuente: "DGT y Ayuntamiento de Zaragoza (CC BY)",
  agrupar: true,
  marcador: "plug-naranja",
  leer: copia("recarga"),
  describir: (p) => {
    const conectores = (Array.isArray(p.con) ? p.con : []) as Conector[];
    const kw = Number(p.kw) || 0;
    return {
      titulo: cadena(p.nombre) || cadena(p.op) || "Punto de recarga",
      subtitulo: [p.op, p.red].map(cadena).filter(Boolean).join(" · ") || "Punto de recarga",
      bloques: filas([
        ["Dirección", lista(p.dir, p.mun)],
        ["Potencia", kw ? `Hasta ${kw} kW, carga ${velocidad(kw)}` : ""],
        [
          "Conectores",
          conectores.map((c) => `${c.n} × ${c.t}${c.kw ? ` (${c.kw} kW)` : ""}`).join(" · "),
        ],
        ["Puntos de carga", p.puntos || ""],
        ["Horario", p.horario],
        ["Pago", Array.isArray(p.pago) ? p.pago.join(", ") : ""],
      ]),
    };
  },
});

export const capaCargaDescarga = crear({
  clave: "carga-descarga",
  nombre: "Carga y descarga",
  icono: "truck",
  categoria: "Tráfico y aparcamiento",
  fuente: "Ayuntamiento de Zaragoza",
  agrupar: true,
  marcador: "truck-naranja",
  leer: copia("carga-descarga"),
  describir: (p) => {
    const categoria = cadena(p.categoria);
    const nocturna = /noct/i.test(categoria);
    const hotel = /hotel/i.test(categoria);
    return {
      marcador: nocturna ? "truck-marino" : hotel ? "truck-cielo" : "truck-naranja",
      titulo: lista(nombrePropio(p.calle_1), p.num_calle1) || "Carga y descarga",
      subtitulo: `Carga y descarga${nocturna ? " nocturna" : hotel ? " de hotel" : ""}`,
      bloques: filas([
        ["Horario", p.horario],
        ["Plazas", p.plazas],
        ["Longitud", p.longitud ? `${cadena(p.longitud)} m` : ""],
      ]),
    };
  },
});

export const capaTaxis = crear({
  clave: "taxis",
  nombre: "Taxis",
  icono: "taxi",
  categoria: "Transporte",
  fuente: "Ayuntamiento de Zaragoza",
  enCerca: true,
  marcador: "taxi-marino",
  leer: municipal(FUENTES.taxis),
  describir: (p) => ({
    titulo: nombrePropio(p.title) || "Parada de taxi",
    subtitulo: "Parada de taxi",
    bloques: filas([["Plazas", p.plazas]]),
  }),
});

export const capaAparcabicis = crear({
  clave: "aparcabicis",
  nombre: "Aparcabicis",
  icono: "bikepark",
  categoria: "Tráfico y aparcamiento",
  fuente: "Ayuntamiento de Zaragoza",
  agrupar: true,
  marcador: "bikepark-marino",
  leer: municipal(FUENTES.aparcabicis),
  describir: (p) => ({
    titulo: nombrePropio(p.title) || "Aparcabicis",
    subtitulo: "Aparcabicis",
    bloques: filas([
      ["Anclajes", p.anclajes],
      ["Plazas", p.plazas],
    ]),
  }),
});

export const capaMotos = crear({
  clave: "motos",
  nombre: "Motos",
  icono: "moto",
  categoria: "Tráfico y aparcamiento",
  fuente: "Ayuntamiento de Zaragoza",
  agrupar: true,
  marcador: "moto-marino",
  leer: municipal(FUENTES.motos),
  describir: (p) => ({
    titulo: nombrePropio(p.title) || "Aparcamiento de motos",
    subtitulo: "Aparcamiento de motos",
    bloques: filas([["Plazas", p.plazas]]),
  }),
});
