import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMGasolineras, type EstacionServicio } from "../../compartido";
import type { Capa, Elemento, Tono } from "../../dominio/capa";
import { dentroDeLaZona } from "../../dominio/geografia";
import { conMemoria } from "../conMemoria";
import { FUENTES } from "../fuentes";
import { filas, nombrePropio } from "../texto";

const { FUELS: COMBUSTIBLES, eur } = ZMGasolineras;
const MEDIA_HORA = 30 * 60_000;
const TRAMO = {
  b: { marcador: "fuel-cielo", tono: "bien", distintivo: "Barato" },
  m: { marcador: "fuel-amarillo", tono: "atencion", distintivo: "Precio medio" },
  c: { marcador: "fuel-naranja-oscuro", tono: "mal", distintivo: "Caro" },
} as const;
const VOLADAS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** «1,389» → «1,38⁹», como en los paneles de las gasolineras. */
const precioDePanel = (precio: number) =>
  eur(precio).replace(/\d$/, (cifra) => VOLADAS[Number(cifra)]!);

/** «CALLE DE LA PAZ» → «Calle de la Paz» */
const direccion = (s: EstacionServicio["s"]) =>
  [s["Dirección"], s["Localidad"]]
    .map(nombrePropio)
    .filter(Boolean)
    .join(", ")
    .replace(/ (De|Del|La|Las|Los|El|Y)(?= )/g, (m) => m.toLowerCase());

function elemento(
  { s, la, lo }: EstacionServicio,
  elegido?: { nombre: string; tono: Tono },
): Elemento {
  const precios = COMBUSTIBLES.map(({ k, n }) => [n, s[k] ? `${s[k]} €/L` : ""] as const);
  return {
    id: s["IDEESS"] ?? `${la},${lo}`,
    lat: la,
    lng: lo,
    marcador: "fuel-naranja",
    titulo: nombrePropio(s["Rótulo"]) || "Gasolinera",
    subtitulo: direccion(s) || "Gasolinera",
    bloques: filas(
      [...precios, ["Horario", s["Horario"]]],
      elegido && { [elegido.nombre]: elegido.tono },
    ),
  };
}

export function capaGasolineras(http: ClienteHttp): Capa {
  const leer = conMemoria(
    async () => {
      const json = await http
        .json(FUENTES.gasolineras)
        .catch(() => http.json(FUENTES.gasolinerasMinisterio));
      return ZMGasolineras.normalizar(json, dentroDeLaZona);
    },
    MEDIA_HORA,
    ({ sinPrecios }) => !sinPrecios,
  );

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
          elementos: estaciones.map((e) => elemento(e)),
          incompleto: !!sinPrecios,
          aviso: sinPrecios
            ? "El Ministerio no responde: se ven las gasolineras, sin precios."
            : `Ninguna gasolinera da el precio de ${combustible.n}.`,
        };
      const { st, t1, t2 } = tramos;
      const barata = st.reduce((a, b) => (b.p < a.p ? b : a));
      return {
        destacado: {
          id: elemento(barata).id,
          titulo: "Más barata",
          dato: `${eur(barata.p)} €/L`,
        },
        leyenda: [
          { color: "cielo", texto: `Barato, hasta ${eur(t1)}` },
          { color: "amarillo", texto: `Medio, hasta ${eur(t2)}` },
          { color: "naranja-oscuro", texto: `Caro, más de ${eur(t2)}` },
        ],
        elementos: st.map((e) => {
          const { marcador, tono, distintivo } = TRAMO[ZMGasolineras.tramo(e.p, t1, t2)];
          return {
            ...elemento(e, { nombre: combustible.n, tono }),
            marcador,
            etiqueta: { texto: precioDePanel(e.p), prioridad: -e.p },
            distintivos: [{ texto: e === barata ? "La más barata" : distintivo, tono }],
          };
        }),
      };
    },
  };
}
