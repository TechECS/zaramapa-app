import {
  GeoJSONSource,
  Layer,
  type GeoJSONSourceRef,
  type PressEventWithFeatures,
  type SymbolLayerSpecification,
} from "@maplibre/maplibre-react-native";
import { useMemo, useRef } from "react";
import type { NativeSyntheticEvent } from "react-native";
import type { Capa, Elemento } from "../../dominio/capa";
import type { Coordenada } from "../../dominio/geografia";
import { FormasDeCapa } from "./FormasDeCapa";
import { formas, puntos, tramos } from "./geojson";
import { GruposDeCapa } from "./GruposDeCapa";
import { estiloEtiqueta, type EstiloEtiqueta } from "./marcadores";

const TAMANO_TEXTO = 13;
/** Distancia en px a la que se juntan los marcadores y zoom desde el que salen sueltos, como en la web. */
const GRUPOS = { radio: 45, zoomSueltos: 16 };
const GRUPOS_CON_SUMA = { radio: 55, zoomSueltos: 15 };

/** El dato va siempre con su pastilla: se dibujan juntos y, si se solapan, el de mayor prioridad tapa entero al otro. */
const disposicion = ({ ancla, letra, texto }: EstiloEtiqueta) =>
  ({
    "symbol-sort-key": ["get", "puesto"],
    "icon-image": ["get", "fondo"],
    "icon-size": ["get", "escala"],
    "icon-anchor": ancla,
    "icon-allow-overlap": true,
    "text-field": ["get", "etiqueta"],
    "text-font": [letra],
    "text-size": ["*", TAMANO_TEXTO, ["get", "escala"]],
    "text-offset": [texto.x / TAMANO_TEXTO, texto.y / TAMANO_TEXTO],
    "text-max-width": 100,
    "text-allow-overlap": true,
  }) satisfies SymbolLayerSpecification["layout"];

const PINTURA = {
  "text-color": ["get", "color"],
  "text-opacity": ["get", "opacidad"],
  "icon-opacity": ["get", "opacidad"],
} satisfies SymbolLayerSpecification["paint"];

interface Props {
  capa: Capa;
  elementos: readonly Elemento[];
  destacado?: string;
  /** `lugar` es donde se ha tocado: en una zona grande, su centro puede quedar lejos. */
  alElegir: (elemento: Elemento, lugar: Coordenada) => void;
  alAcercar: (centro: Coordenada, zoom: number) => void;
}

export function CapaEnMapa({ capa, elementos, destacado, alElegir, alAcercar }: Props) {
  const fuente = useRef<GeoJSONSourceRef>(null);
  const datos = useMemo(() => puntos(elementos, destacado), [elementos, destacado]);
  const lineas = useMemo(() => tramos(elementos), [elementos]);
  const dibujos = useMemo(() => formas(elementos), [elementos]);
  const etiqueta = estiloEtiqueta(capa.icono);
  const { radio, zoomSueltos } = typeof capa.agrupar === "object" ? GRUPOS_CON_SUMA : GRUPOS;
  const id = `capa-${capa.clave}`;

  const alPulsar = async (evento: NativeSyntheticEvent<PressEventWithFeatures>) => {
    evento.stopPropagation();
    const { features, lngLat } = evento.nativeEvent;
    // Si el toque cae sobre varias, gana la que se ve encima
    const tocado = features.find((f) => f.properties?.destacado) ?? features[0];
    if (!tocado) return;
    const grupo = tocado.properties?.cluster_id as number | undefined;
    if (grupo === undefined) {
      const elemento = elementos.find((e) => e.id === tocado.properties?.elemento);
      if (elemento)
        alElegir(elemento, elemento.forma ? { lng: lngLat[0], lat: lngLat[1] } : elemento);
      return;
    }
    if (tocado.geometry.type !== "Point") return;
    const [lng, lat] = tocado.geometry.coordinates;
    const zoom = await fuente.current?.getClusterExpansionZoom(grupo);
    alAcercar({ lat: lat!, lng: lng! }, zoom ?? zoomSueltos);
  };

  return (
    <>
      {dibujos.features.length > 0 && <FormasDeCapa id={id} datos={dibujos} alPulsar={alPulsar} />}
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
        clusterRadius={radio}
        clusterMaxZoom={zoomSueltos - 1}
        clusterProperties={{ total: ["+", ["get", "cantidad"]] }}
        onPress={alPulsar}
      >
        {capa.agrupar && <GruposDeCapa id={id} icono={capa.icono} agrupar={capa.agrupar} />}
        <Layer
          id={`${id}-puntos`}
          type="symbol"
          filter={["has", "marcador"]}
          layout={{ "icon-image": ["get", "marcador"], "icon-allow-overlap": true }}
        />
        {etiqueta && (
          <>
            <Layer
              id={`${id}-etiquetas`}
              type="symbol"
              filter={["all", ["has", "etiqueta"], ["!", ["get", "destacado"]]]}
              layout={disposicion(etiqueta)}
              paint={PINTURA}
            />
            <Layer
              id={`${id}-destacado`}
              type="symbol"
              filter={["all", ["has", "etiqueta"], ["get", "destacado"]]}
              layout={disposicion(etiqueta)}
              paint={PINTURA}
            />
          </>
        )}
      </GeoJSONSource>
    </>
  );
}
