import {
  GeoJSONSource,
  Layer,
  type GeoJSONSourceRef,
  type PressEventWithFeatures,
} from "@maplibre/maplibre-react-native";
import { useMemo, useRef } from "react";
import type { NativeSyntheticEvent } from "react-native";
import type { Capa, Elemento } from "../../dominio/capa";
import type { Coordenada } from "../../dominio/geografia";
import { COLOR } from "../../marca/tema";
import { LETRA_MAPA } from "./estilo";
import { puntos, tramos } from "./geojson";

const ZOOM_SIN_GRUPOS = 16;

interface Props {
  capa: Capa;
  elementos: readonly Elemento[];
  alElegir: (elemento: Elemento) => void;
  alAcercar: (centro: Coordenada, zoom: number) => void;
}

export function CapaEnMapa({ capa, elementos, alElegir, alAcercar }: Props) {
  const fuente = useRef<GeoJSONSourceRef>(null);
  const datos = useMemo(() => puntos(elementos), [elementos]);
  const lineas = useMemo(() => tramos(elementos), [elementos]);
  const id = `capa-${capa.clave}`;

  const alPulsar = async (evento: NativeSyntheticEvent<PressEventWithFeatures>) => {
    evento.stopPropagation();
    const tocado = evento.nativeEvent.features[0];
    if (!tocado) return;
    const grupo = tocado.properties?.cluster_id as number | undefined;
    if (grupo === undefined) {
      const elemento = elementos.find((e) => e.id === tocado.properties?.elemento);
      if (elemento) alElegir(elemento);
      return;
    }
    if (tocado.geometry.type !== "Point") return;
    const [lng, lat] = tocado.geometry.coordinates;
    const zoom = await fuente.current?.getClusterExpansionZoom(grupo);
    alAcercar({ lat: lat!, lng: lng! }, zoom ?? ZOOM_SIN_GRUPOS);
  };

  return (
    <>
      {lineas.features.length > 0 && (
        <GeoJSONSource id={`${id}-tramos`} data={lineas} onPress={alPulsar}>
          <Layer
            id={`${id}-tramos-linea`}
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": ["get", "color"], "line-width": 6, "line-opacity": 0.85 }}
          />
        </GeoJSONSource>
      )}
      <GeoJSONSource
        ref={fuente}
        id={id}
        data={datos}
        cluster={!!capa.agrupar}
        clusterRadius={45}
        clusterMaxZoom={ZOOM_SIN_GRUPOS - 1}
        onPress={alPulsar}
      >
        <Layer
          id={`${id}-grupos`}
          type="circle"
          filter={["has", "point_count"]}
          paint={{
            "circle-color": COLOR.marino,
            "circle-radius": ["step", ["get", "point_count"], 16, 10, 19, 100, 23],
            "circle-stroke-color": COLOR.crema,
            "circle-stroke-width": 2,
          }}
        />
        <Layer
          id={`${id}-numeros`}
          type="symbol"
          filter={["has", "point_count"]}
          layout={{
            "text-field": ["to-string", ["get", "point_count"]],
            "text-font": LETRA_MAPA,
            "text-size": 13,
            "text-allow-overlap": true,
          }}
          paint={{ "text-color": COLOR.blanco }}
        />
        <Layer
          id={`${id}-puntos`}
          type="symbol"
          filter={["!", ["has", "point_count"]]}
          layout={{
            "icon-image": ["get", "marcador"],
            "icon-allow-overlap": true,
            "text-field": ["get", "etiqueta"],
            "text-font": LETRA_MAPA,
            "text-size": 13,
            "text-anchor": "top",
            "text-offset": [0, 1.1],
            "text-optional": true,
          }}
          paint={{
            "text-color": COLOR.marino,
            "text-halo-color": COLOR.crema,
            "text-halo-width": 2,
          }}
        />
      </GeoJSONSource>
    </>
  );
}
