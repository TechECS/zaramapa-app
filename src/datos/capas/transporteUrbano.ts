import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMTransporte } from "../../compartido";
import type { Bloque, Capa, Elemento } from "../../dominio/capa";
import { FUENTES } from "../fuentes";
import { aPuntos, leerGeojsonPaginado, type Punto } from "../geojson";
import { cadena, filas, nombrePropio } from "../texto";

const PREFIJO_AVANZA = "tuzsa";

/** «(505) Hernán Cortés N.º 6 Líneas: 35, 38» → sus tres partes. */
export function leerTitulo(titulo: string): { codigo: string; nombre: string; lineas: string } {
  const m = /^\((\w+)\)\s*(.*?)(?:\s+L[ií]neas?:\s*(.+))?$/i.exec(titulo.trim());
  return m
    ? { codigo: m[1]!, nombre: m[2] || titulo, lineas: m[3] ?? "" }
    : { codigo: "", nombre: titulo.trim(), lineas: "" };
}

function parada({ lat, lng, propiedades: p }: Punto, tipo: string, marcador: string): Elemento {
  const { codigo, nombre, lineas } = leerTitulo(cadena(p.title));
  return {
    id: cadena(p.id) || `${lat},${lng}`,
    lat,
    lng,
    marcador,
    titulo: nombrePropio(nombre) || tipo,
    subtitulo: codigo ? `${tipo} ${codigo}` : tipo,
    bloques: filas([["Líneas", lineas || p.lineas]]),
  };
}

function panel(json: unknown): Bloque[] {
  const tiempos = ZMTransporte.tiempos(json);
  return [
    {
      tipo: "panel",
      titulo: "Próximas llegadas",
      llegadas: tiempos?.conTiempos ? tiempos.filas : [],
      vacio: "Sin estimaciones ahora",
    },
  ];
}

export function capaBus(http: ClienteHttp): Capa {
  return {
    clave: "bus",
    nombre: "Autobús",
    icono: "bus",
    categoria: "Transporte",
    fuente: "Ayuntamiento de Zaragoza y Avanza",
    agrupar: true,
    enCerca: true,
    async cargar() {
      const puntos = await leerGeojsonPaginado(http, FUENTES.postesBus);
      return { elementos: puntos.map((p) => parada(p, "Parada de autobús", "bus-marino")) };
    },
    async detalle({ id }) {
      return id.startsWith(PREFIJO_AVANZA) ? panel(await http.json(FUENTES.tiemposBus(id))) : [];
    },
  };
}

export function capaTranvia(http: ClienteHttp): Capa {
  /** La API principal a veces responde sin paradas: entonces se leen de IDEZar, que no da tiempos. */
  async function paradas(): Promise<Punto[]> {
    const principales = await leerGeojsonPaginado(http, FUENTES.paradasTranvia).catch(() => []);
    return principales.length
      ? principales
      : aPuntos(ZMTransporte.paradasTranvia(await http.json(FUENTES.paradasTranviaIdezar)));
  }
  return {
    clave: "tranvia",
    nombre: "Tranvía",
    icono: "tram",
    categoria: "Transporte",
    fuente: "Ayuntamiento de Zaragoza",
    enCerca: true,
    async cargar() {
      return {
        elementos: (await paradas()).map((p) => parada(p, "Parada de tranvía", "tram-marino")),
      };
    },
    async detalle({ id }) {
      const sinTiempos = id.includes(","); // identificada por su posición: viene de IDEZar
      return sinTiempos ? [] : panel(await http.json(FUENTES.tiemposTranvia(id)));
    },
  };
}
