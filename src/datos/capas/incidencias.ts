import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMIncidencias, type Incidencia } from "../../compartido";
import type { Capa, Distintivo, Elemento } from "../../dominio/capa";
import { FUENTES, INCIDENCIAS_WEB } from "../fuentes";
import { cadena, fechaCorta, filas, hoyEnMadrid } from "../texto";

const TIPO = {
  Corte: { marcador: "stop-naranja-oscuro", color: "naranja-oscuro", tono: "mal" },
  Obras: { marcador: "barrier-naranja", color: "naranja", tono: "mal" },
  Otros: { marcador: "warn-amarillo", color: "amarillo", tono: "atencion" },
} as const;

function fechas({ inicio, fin }: Incidencia): string {
  if (inicio && fin) return `Del ${fechaCorta(inicio)} al ${fechaCorta(fin)}`;
  if (inicio) return `Desde el ${fechaCorta(inicio)}, sin fecha de fin`;
  return fin ? `Hasta el ${fechaCorta(fin)}` : "";
}

function aElemento(i: Incidencia, hoy: string): Elemento {
  const { marcador, color, tono } = TIPO[i.tipo as keyof typeof TIPO] ?? TIPO.Otros;
  const distintivos: Distintivo[] = [
    { texto: i.tipo || "Incidencia", tono },
    { texto: ZMIncidencias.estado(i, hoy), tono: "neutro" },
  ];
  return {
    id: i.id ?? `${i.lat},${i.lon}`,
    lat: i.lat,
    lng: i.lon,
    marcador,
    titulo: ZMIncidencias.direccion(i),
    subtitulo: cadena(i.via) || "Obra o incidencia",
    distintivos,
    bloques: [
      ...(i.detalle && i.detalle !== i.titulo
        ? [{ tipo: "texto", texto: i.detalle } as const]
        : []),
      ...filas([
        ["Fechas", fechas(i)],
        ["Barrio", i.barrio],
        ["Fuente", i.fuente],
        ["Situación", ZMIncidencias.PRECISION[i.precision ?? ""]],
      ]),
    ],
    enlaces: i.id
      ? [
          {
            texto: "Ver el aviso",
            url: `${INCIDENCIAS_WEB}/#${encodeURIComponent(i.id)}`,
            icono: "barrier",
          },
        ]
      : [],
    tramos: i.trazado?.length
      ? { color, lineas: i.trazado.map((l) => l.map(([lat, lon]) => [lon, lat])) }
      : undefined,
  };
}

export function capaIncidencias(http: ClienteHttp): Capa {
  return {
    clave: "incidencias",
    nombre: "Obras e incidencias",
    icono: "barrier",
    categoria: "Tráfico y aparcamiento",
    fuente: "obraseincidenciaszaragoza.es (Ayuntamiento y DGT)",
    refresco: 10 * 60_000,
    async cargar() {
      const json = await http.json(FUENTES.incidencias);
      const hoy = hoyEnMadrid();
      const caidas = ZMIncidencias.fuentesCaidas(json);
      return {
        elementos: ZMIncidencias.visibles(json).map((i) => aElemento(i, hoy)),
        aviso: caidas.length ? `Sin datos recientes de ${caidas.join(", ")}.` : undefined,
      };
    },
  };
}
