import type { ClienteHttp } from "../../aplicacion/puertos";
import { ZMFarmacias, type Farmacia } from "../../compartido";
import type { Capa, Elemento } from "../../dominio/capa";
import { FUENTES } from "../fuentes";
import { filas, nombrePropio } from "../texto";

const { hm, fechaApi } = ZMFarmacias;

function aElemento(f: Farmacia, abierta: boolean): Elemento {
  const telefono = f.tel.replace(/[^\d+]/g, "");
  return {
    id: f.id,
    lat: f.lat,
    lng: f.lon,
    marcador: abierta ? "pharmacy-marino" : "pharmacy-amarillo",
    titulo: nombrePropio(f.nombre.replace(/^Farmacia\s+/i, "")),
    subtitulo: "Farmacia de guardia",
    distintivos: [
      abierta
        ? { texto: "Abierta ahora", tono: "bien" }
        : { texto: "Por confirmar", tono: "atencion" },
    ],
    bloques: [
      ...filas([
        ["Dirección", f.dir],
        ["Zona", f.sector],
        ["Guardia", f.h?.iv.map(([de, a]) => `${hm(de)}–${hm(a)}`).join(" y ")],
        ["Teléfono", f.tel],
      ]),
      { tipo: "texto", texto: "Llama antes de ir: las guardias pueden cambiar." },
    ],
    enlaces: telefono ? [{ texto: "Llamar", url: `tel:${telefono}`, icono: "phone" }] : [],
  };
}

export function capaFarmacias(http: ClienteHttp): Capa {
  const delDia = async (fecha: Date): Promise<Farmacia[]> => {
    const dia = fechaApi(fecha);
    const json = await http
      .json(FUENTES.farmacias(dia, "geojson"))
      .catch(() => http.json(FUENTES.farmacias(dia, "json")));
    return ZMFarmacias.normalizar(json, fecha);
  };

  return {
    clave: "farmacias",
    nombre: "Farmacias de guardia",
    icono: "pharmacy",
    categoria: "Servicios",
    fuente: "Ayuntamiento de Zaragoza y Colegio de Farmacéuticos",
    enCerca: true,
    refresco: 5 * 60_000,
    async cargar() {
      const ahora = new Date();
      const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
      const ayer = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() - 1);
      // La guardia de un día sigue la madrugada del siguiente: hacen falta las dos
      const [deAyer, deHoy] = await Promise.all([delDia(ayer), delDia(hoy)]);
      const minuto = ahora.getHours() * 60 + ahora.getMinutes();
      const elementos = ZMFarmacias.guardias(deAyer, deHoy, minuto)
        .filter(({ e }) => e.st !== "cerrada")
        .map(({ f, e }) => aElemento(f, e.st === "abierta"));
      return {
        elementos,
        aviso: elementos.length
          ? undefined
          : "No consta ninguna farmacia de guardia abierta ahora.",
      };
    },
  };
}
