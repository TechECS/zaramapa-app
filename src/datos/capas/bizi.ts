import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMBizi } from "../../compartido";
import type { Capa, Distintivo } from "../../dominio/capa";
import { filas, nombrePropio } from "../texto";

const NIVEL = {
  bien: { marcador: "bike-cielo", distintivo: { texto: "Hay bicis", tono: "bien" } },
  pocas: { marcador: "bike-amarillo", distintivo: { texto: "Quedan pocas", tono: "atencion" } },
  vacia: { marcador: "bike-naranja-oscuro", distintivo: { texto: "Sin bicis", tono: "mal" } },
  fuera: { marcador: "bike-gris", distintivo: { texto: "Fuera de servicio", tono: "neutro" } },
} as const satisfies Record<string, { marcador: string; distintivo: Distintivo }>;

interface InformacionEstaciones {
  data?: { stations?: unknown[] };
}

export function capaBizi(http: ClienteHttp): Capa {
  async function feeds(): Promise<Record<string, string>> {
    let fallo: unknown;
    for (const indice of ZMBizi.INDICES) {
      try {
        return ZMBizi.feeds(await http.json(indice));
      } catch (e) {
        fallo = e;
      }
    }
    throw fallo;
  }

  return {
    clave: "bizi",
    nombre: "Bizi",
    icono: "bike",
    categoria: "Transporte",
    fuente: "Bizi Zaragoza (GBFS)",
    agrupar: { sumar: "est." },
    enCerca: true,
    refresco: 60_000,
    async cargar() {
      const { station_information, station_status } = await feeds();
      const [info, estado] = await Promise.all([
        http.json<InformacionEstaciones>(station_information!),
        http.json(station_status!),
      ]);
      return {
        elementos: ZMBizi.estaciones(info.data?.stations ?? [], estado).map((e) => {
          const { marcador, distintivo } = NIVEL[ZMBizi.nivel(e.bicis, e.ok)];
          return {
            id: String(e.id),
            lat: e.lat,
            lng: e.lon,
            marcador,
            etiqueta: { texto: e.ok ? String(e.bicis) : "–", prioridad: 0 },
            cantidad: e.bicis,
            titulo: nombrePropio(e.nombre) || "Estación Bizi",
            subtitulo: `Bizi · ${e.bicis} ${e.bicis === 1 ? "bici libre" : "bicis libres"}`,
            distintivos: [distintivo],
            bloques: filas([
              ["Bicis libres", e.bicis],
              ["Anclajes libres", e.anclajes],
            ]),
          };
        }),
      };
    },
  };
}
