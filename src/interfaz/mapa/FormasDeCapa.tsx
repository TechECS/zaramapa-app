import { GeoJSONSource, Layer, type PressEventWithFeatures } from "@maplibre/maplibre-react-native";
import type { FeatureCollection } from "geojson";
import type { NativeSyntheticEvent } from "react-native";

interface Props {
  id: string;
  datos: FeatureCollection;
  alPulsar: (evento: NativeSyntheticEvent<PressEventWithFeatures>) => void;
}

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
        filter={["==", ["get", "clase"], "LineString"]}
        layout={{ "line-cap": "round", "line-join": "round" }}
        paint={{
          "line-color": ["get", "color"],
          "line-width": ["get", "grosor"],
          "line-opacity": ["get", "opacidad"],
        }}
      />
      <Layer
        id={`${id}-circulos`}
        type="circle"
        filter={["==", ["get", "clase"], "Point"]}
        paint={{
          "circle-color": ["get", "color"],
          "circle-radius": ["get", "radio"],
          "circle-stroke-color": ["get", "borde"],
          "circle-stroke-width": ["get", "grosor"],
        }}
      />
    </GeoJSONSource>
  );
}
