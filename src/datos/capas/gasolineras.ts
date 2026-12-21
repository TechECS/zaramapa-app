import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMGasolineras, type EstacionServicio } from "../../compartido";
import type { Capa, Distintivo, Elemento } from "../../dominio/capa";
import { dentroDeLaZona } from "../../dominio/geografia";
import { conMemoria } from "../conMemoria";
import { FUENTES } from "../fuentes";
import { filas, nombrePropio } from "../texto";

const { FUELS: COMBUSTIBLES, eur } = ZMGasolineras;
const MEDIA_HORA = 30 * 60_000;
const TRAMO = {
  b: { marcador: "fuel-cielo", distintivo: { texto: "Barato", tono: "bien" } },
  m: { marcador: "fuel-amarillo", distintivo: { texto: "Precio medio", tono: "atencion" } },
  c: { marcador: "fuel-naranja-oscuro", distintivo: { texto: "Caro", tono: "mal" } },
} as const;

function elemento({ s, la, lo }: EstacionServicio): Elemento {
  const precios = COMBUSTIBLES.map(({ k, n }) => [n, s[k] ? `${s[k]} €/L` : ""] as const);
  return {
    id: s["IDEESS"] ?? `${la},${lo}`,
    lat: la,
    lng: lo,
    marcador: "fuel-naranja",
    titulo: nombrePropio(s["Rótulo"]) || "Gasolinera",
    subtitulo: nombrePropio(s["Dirección"]) || "Gasolinera",
    bloques: filas([...precios, ["Horario", s["Horario"]]]),
  };
}

export function capaGasolineras(http: ClienteHttp): Capa {
  const leer = conMemoria(async () => {
    const json = await http
      .json(FUENTES.gasolineras)
      .catch(() => http.json(FUENTES.gasolinerasMinisterio));
    return ZMGasolineras.normalizar(json, dentroDeLaZona);
  }, MEDIA_HORA);

  return {
    clave: "gasolineras",
    nombre: "Gasolineras",
    icono: "fuel",
    categoria: "Tráfico y aparcamiento",
    fuente: "Ministerio para la Transición Ecológica",
    enCerca: true,
    refresco: MEDIA_HORA,
    opciones: COMBUSTIBLES.map(({ k, n }) => ({ clave: k, nombre: n })),
    async cargar(opcion) {
      const { sinPrecios, estaciones } = await leer();
      const combustible = COMBUSTIBLES.find((c) => c.k === opcion) ?? COMBUSTIBLES[0]!;
      const tramos = sinPrecios ? null : ZMGasolineras.tramos(estaciones, combustible);
      if (!tramos)
        return {
          elementos: estaciones.map(elemento),
          aviso: sinPrecios
            ? "El Ministerio no responde: se ven las gasolineras, sin precios."
            : `Ninguna gasolinera da el precio de ${combustible.n}.`,
        };
      const minimo = Math.min(...tramos.st.map((e) => e.p));
      return {
        elementos: tramos.st.map((e) => {
          const { marcador, distintivo } = TRAMO[ZMGasolineras.tramo(e.p, tramos.t1, tramos.t2)];
          const distintivos: Distintivo[] = [
            { texto: `${combustible.n}: ${eur(e.p)} €/L`, tono: "neutro" },
            e.p === minimo ? { texto: "La más barata", tono: "bien" } : distintivo,
          ];
          return { ...elemento(e), marcador, etiqueta: eur(e.p), distintivos };
        }),
      };
    },
  };
}
