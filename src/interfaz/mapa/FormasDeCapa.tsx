import { GeoJSONSource, Layer, type PressEventWithFeatures } from "@maplibre/maplibre-react-native";
import type { FeatureCollection } from "geojson";
import type { NativeSyntheticEvent } from "react-native";

interface Props {
  id: string;
  datos: FeatureCollection;
  alPulsar: (evento: NativeSyntheticEvent<PressEventWithFeatures>) => void;
}

const LADO_GLIFO = 24;
/** Parte del diámetro del punto que ocupa su icono, como en la web. */
const OCUPACION = 0.62;

/** Las líneas discontinuas distintas que hay. El mapa no puede leerlas de cada elemento: hace falta una capa por cada una. */
const discontinuas = ({ features }: FeatureCollection) => [
  ...new Set(
    features.flatMap(({ properties: p }) =>
      p?.discontinua ? [`${p.discontinua},${p.grosor}`] : [],
    ),
  ),
];

/** Zonas, líneas y puntos con el aspecto que trae cada elemento. */
export function FormasDeCapa({ id, datos, alPulsar }: Props) {
  return (
    <GeoJSONSource id={`${id}-formas`} data={datos} onPress={alPulsar}>
      <Layer
        id={`${id}-zonas`}
        type="fill"
        filter={["==", ["get", "clase"], "Polygon"]}
        paint={{ "fill-color": ["get", "color"], "fill-opacity": ["get", "opacidad"] }}
      />
      <Layer
        id={`${id}-bordes`}
        type="line"
        filter={["==", ["get", "clase"], "Polygon"]}
        layout={{ "line-join": "round" }}
        paint={{ "line-color": ["get", "borde"], "line-width": ["get", "grosor"] }}
      />
      <Layer
        id={`${id}-lineas`}
        type="line"
        filter={["all", ["==", ["get", "clase"], "LineString"], ["==", ["get", "discontinua"], ""]]}
        layout={{ "line-cap": "round", "line-join": "round" }}
        paint={{
          "line-color": ["get", "color"],
          "line-width": ["get", "grosor"],
          "line-opacity": ["get", "opacidad"],
        }}
      />
      {discontinuas(datos).map((clave) => {
        const [raya, hueco, grosor] = clave.split(",").map(Number) as [number, number, number];
        return (
          <Layer
            key={clave}
            id={`${id}-lineas-${clave}`}
            type="line"
            filter={[
              "all",
              ["==", ["get", "discontinua"], `${raya},${hueco}`],
              ["==", ["get", "grosor"], grosor],
            ]}
            layout={{ "line-join": "round" }}
            paint={{
              "line-color": ["get", "color"],
              "line-width": grosor,
              "line-opacity": ["get", "opacidad"],
              "line-dasharray": [raya / grosor, hueco / grosor],
            }}
          />
        );
      })}
      <Layer
        id={`${id}-circulos`}
        type="circle"
        filter={["==", ["get", "clase"], "Point"]}
        paint={{
          "circle-color": ["get", "color"],
          "circle-radius": ["get", "radio"],
          "circle-stroke-color": ["get", "borde"],
          "circle-stroke-width": ["get", "grosor"],
          "circle-opacity": ["get", "opacidad"],
        }}
      />
      <Layer
        id={`${id}-glifos`}
        type="symbol"
        filter={["has", "glifo"]}
        layout={{
          "icon-image": ["get", "glifo"],
          "icon-size": ["*", ["get", "radio"], (2 * OCUPACION) / LADO_GLIFO],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
        }}
      />
    </GeoJSONSource>
  );
}
