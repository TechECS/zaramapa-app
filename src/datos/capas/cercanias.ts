import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMCercanias, type Salida } from "../../compartido";
import type { Bloque, Capa, Elemento } from "../../dominio/capa";
import { dentroDeLaZona } from "../../dominio/geografia";
import { conMemoria } from "../conMemoria";
import { FUENTES } from "../fuentes";
import { filas } from "../texto";

const PREFIJO_ESTACION = "estacion:";
const UN_DIA = 24 * 60 * 60_000;
const SIN_PARADA = "00000";

type Estaciones = ReturnType<typeof ZMCercanias.estaciones>;

export function panelSalidas(salidas: Salida[], ahora: number): Bloque[] {
  const grupos = ZMCercanias.agruparSalidas(salidas, ahora);
  const retrasos = grupos
    .map((g) => g[0]!)
    .filter((s) => (s.retraso ?? 0) > 0)
    .map((s) => `${s.linea} a ${s.destino}: +${s.retraso} min de retraso`);
  return [
    {
      tipo: "panel",
      titulo: "Próximas salidas",
      vacio: "Sin salidas en las próximas horas",
      llegadas: grupos.map((g) => ({
        linea: g[0]!.linea || "C",
        destino: g[0]!.destino.replace(/^Zaragoza\s*-\s*/i, ""),
        tiempos: g.slice(0, 2).map((s) => ZMCercanias.cuando(s.hora, ahora)),
      })),
    },
    ...(retrasos.length ? [{ tipo: "texto", texto: retrasos.join("\n") } as const] : []),
  ];
}

export function capaCercanias(http: ClienteHttp): Capa {
  const leerEstaciones = conMemoria(
    async () => ZMCercanias.estaciones(await http.json(FUENTES.estacionesRenfe)),
    UN_DIA,
  );

  const deEstaciones = (estaciones: Estaciones): Elemento[] =>
    Object.entries(estaciones)
      .filter(([, e]) => dentroDeLaZona(e.lat, e.lon))
      .map(([codigo, e]) => ({
        id: PREFIJO_ESTACION + codigo,
        lat: e.lat,
        lng: e.lon,
        marcador: "station-marino",
        titulo: e.name,
        subtitulo: "Estación de Cercanías",
      }));

  const deTrenes = (json: unknown, estaciones: Estaciones): Elemento[] =>
    ZMCercanias.parseVehiculos(json)
      .filter((t) => dentroDeLaZona(t.la, t.lo))
      .map((t) => {
        const parada =
          t.stop && t.stop !== SIN_PARADA ? (estaciones[t.stop]?.name ?? `estación ${t.stop}`) : "";
        return {
          id: `tren:${t.id}`,
          lat: t.la,
          lng: t.lo,
          marcador: "train-marino",
          etiqueta: { texto: t.line, prioridad: 0 },
          titulo: `Tren ${t.line}`,
          subtitulo: "Cercanías, posición en directo",
          bloques: filas([
            [ZMCercanias.ESTADO[t.status] ?? "Estación", parada],
            ["Andén", t.platform],
            ["Número de tren", t.trip],
          ]),
        };
      });

  return {
    clave: "cercanias",
    nombre: "Cercanías",
    icono: "train",
    categoria: "Transporte",
    fuente: "Renfe Operadora",
    enCerca: true,
    refresco: 30_000,
    async cargar() {
      // Cada mitad es útil sin la otra: solo se da por fallida si fallan las dos
      const [estaciones, trenes] = await Promise.allSettled([
        leerEstaciones(),
        http.json(FUENTES.trenes),
      ]);
      if (estaciones.status === "rejected" && trenes.status === "rejected") throw estaciones.reason;
      const nombres = estaciones.status === "fulfilled" ? estaciones.value : {};
      return {
        elementos: [
          ...deEstaciones(nombres),
          ...(trenes.status === "fulfilled" ? deTrenes(trenes.value, nombres) : []),
        ],
        aviso:
          trenes.status === "rejected" ? "Renfe no da ahora la posición de los trenes." : undefined,
      };
    },
    async detalle(elemento) {
      if (!elemento.id.startsWith(PREFIJO_ESTACION)) return [];
      const codigo = elemento.id.slice(PREFIJO_ESTACION.length);
      const { salidas } = await http.json<{ salidas?: Salida[] }>(FUENTES.salidas(codigo));
      return panelSalidas(salidas ?? [], Date.now());
    },
  };
}
