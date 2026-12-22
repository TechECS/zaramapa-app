import { Layer, type CircleLayerSpecification } from "@maplibre/maplibre-react-native";
import type { Capa } from "../../dominio/capa";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR } from "../../marca/tema";
import { LETRA_MAPA } from "./estilo";

const CUANTOS = ["get", "point_count"] as ["get", "point_count"];
const ES_GRUPO = ["has", "point_count"] as ["has", "point_count"];
type Color = NonNullable<CircleLayerSpecification["paint"]>["circle-color"];

interface Props {
  id: string;
  icono: NombreIcono;
  agrupar: NonNullable<Capa["agrupar"]>;
}

/** Círculos que juntan marcadores próximos. */
export function GruposDeCapa({ id, icono, agrupar }: Props) {
  return agrupar === true ? (
    <GruposConNumero id={id} icono={icono} />
  ) : (
    <GruposConSuma id={id} unidad={agrupar.sumar} />
  );
}

/** El color dice cuántos hay (menos de 10, de 10 a 99, 100 o más) y el icono de debajo, de qué son. */
function GruposConNumero({ id, icono }: { id: string; icono: NombreIcono }) {
  const color: Color = ["step", CUANTOS, COLOR.cielo, 10, COLOR.amarillo, 100, COLOR.naranja];
  return (
    <>
      <Layer
        id={`${id}-halo`}
        type="circle"
        filter={ES_GRUPO}
        paint={{ "circle-color": color, "circle-radius": 20, "circle-opacity": 0.65 }}
      />
      <Layer
        id={`${id}-grupos`}
        type="circle"
        filter={ES_GRUPO}
        paint={{ "circle-color": color, "circle-radius": 15 }}
      />
      <Layer
        id={`${id}-numeros`}
        type="symbol"
        filter={ES_GRUPO}
        layout={{
          "icon-image": ["step", CUANTOS, `glifo-${icono}-marino`, 100, `glifo-${icono}-blanco`],
          "icon-offset": [0, 7],
          "icon-allow-overlap": true,
          "text-field": ["to-string", CUANTOS],
          "text-font": LETRA_MAPA,
          "text-size": 13,
          "text-offset": [0, -0.45],
          "text-allow-overlap": true,
        }}
        paint={{ "text-color": ["step", CUANTOS, COLOR.marino, 100, COLOR.blanco] }}
      />
    </>
  );
}

/** Total de la zona en grande (bicis libres) y, debajo, cuántas estaciones lo suman. */
function GruposConSuma({ id, unidad }: { id: string; unidad: string }) {
  return (
    <>
      <Layer
        id={`${id}-grupos`}
        type="circle"
        filter={ES_GRUPO}
        paint={{
          "circle-color": COLOR.marino,
          "circle-radius": ["step", CUANTOS, 18, 10, 20, 30, 22],
          "circle-stroke-color": COLOR.crema,
          "circle-stroke-width": 3,
        }}
      />
      <Layer
        id={`${id}-numeros`}
        type="symbol"
        filter={ES_GRUPO}
        layout={{
          "text-field": [
            "format",
            ["to-string", ["get", "total"]],
            {},
            "\n",
            {},
            ["concat", ["to-string", CUANTOS], ` ${unidad}`],
            { "font-scale": 0.62 },
          ],
          "text-font": LETRA_MAPA,
          "text-size": 15,
          "text-line-height": 1.05,
          "text-allow-overlap": true,
        }}
        paint={{ "text-color": COLOR.blanco }}
      />
    </>
  );
}
