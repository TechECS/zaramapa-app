import { Camera, Images, Map, UserLocation, type CameraRef } from "@maplibre/maplibre-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, BackHandler, ScrollView, StyleSheet, View } from "react-native";
import type { Capa, Elemento } from "../../dominio/capa";
import { CENTRO, ZONA, type Coordenada } from "../../dominio/geografia";
import { COLOR } from "../../marca/tema";
import { BotonRedondo } from "../componentes/BotonRedondo";
import { Ficha } from "../componentes/Ficha";
import { PanelCapas } from "../componentes/PanelCapas";
import { Pastilla } from "../componentes/Pastilla";
import { Texto } from "../componentes/Texto";
import { CapaEnMapa } from "../mapa/CapaEnMapa";
import { ATRIBUCION, ESTILO_BASE } from "../mapa/estilo";
import { MARCADORES } from "../mapa/marcadores.generado";
import { useEstadoCapas, useServicios } from "../servicios";

const ZOOM_CERCA = 16;
const MARGEN = 0.15;
const LIMITES: [number, number, number, number] = [
  ZONA.oeste - MARGEN,
  ZONA.sur - MARGEN,
  ZONA.este + MARGEN,
  ZONA.norte + MARGEN,
];

export interface Seleccion {
  clave: string;
  elemento: Elemento;
}

interface Props {
  visible: boolean;
  seleccion: Seleccion | null;
  alSeleccionar: (seleccion: Seleccion | null) => void;
}

export function PantallaMapa({ visible, seleccion, alSeleccionar }: Props) {
  const { catalogo, gestor, ubicacion } = useServicios();
  const { activas, capas } = useEstadoCapas();
  const camara = useRef<CameraRef>(null);
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [conPosicion, setConPosicion] = useState(false);

  const irA = useCallback(({ lat, lng }: Coordenada, zoom: number) => {
    camara.current?.easeTo({ center: [lng, lat], zoom, duration: 500 });
  }, []);

  // Lo elegido en «Cerca» se centra en el mapa; lo tocado en el propio mapa ya está a la vista
  const tocadoEnMapa = useRef<string | null>(null);
  useEffect(() => {
    if (seleccion && seleccion.elemento.id !== tocadoEnMapa.current)
      irA(seleccion.elemento, ZOOM_CERCA);
    tocadoEnMapa.current = null;
  }, [seleccion, irA]);

  useEffect(() => {
    if (!visible || !seleccion) return;
    const oyente = BackHandler.addEventListener("hardwareBackPress", () => {
      alSeleccionar(null);
      return true;
    });
    return () => oyente.remove();
  }, [visible, seleccion, alSeleccionar]);

  const elegir = (capa: Capa, elemento: Elemento) => {
    tocadoEnMapa.current = elemento.id;
    alSeleccionar({ clave: capa.clave, elemento });
  };

  const situarme = async () => {
    const resultado = await ubicacion.actual();
    if (resultado.estado === "ok") {
      setConPosicion(true);
      irA(resultado.posicion, ZOOM_CERCA);
    } else {
      Alert.alert(
        "No sabemos dónde estás",
        resultado.estado === "sin-permiso"
          ? "Da permiso de ubicación a ZaraMapa en los ajustes del teléfono."
          : "Comprueba que la ubicación del teléfono está encendida.",
      );
    }
  };

  const encendidas = catalogo.todas().filter((c) => activas.includes(c.clave));
  const avisos = encendidas.flatMap((c) => {
    const estado = capas[c.clave];
    if (estado?.fase === "error") return [`${c.nombre}: ${estado.error}.`];
    return estado?.aviso ? [estado.aviso] : [];
  });
  const capaElegida = seleccion && catalogo.obtener(seleccion.clave);
  // Si la capa se ha refrescado, la ficha enseña los datos nuevos del mismo elemento
  const elemento =
    seleccion &&
    (capas[seleccion.clave]?.elementos.find((e) => e.id === seleccion.elemento.id) ??
      seleccion.elemento);

  return (
    <View style={[estilos.pantalla, !visible && estilos.oculta]}>
      <Map
        style={estilos.mapa}
        mapStyle={ESTILO_BASE}
        androidView="texture"
        attribution={false}
        logo={false}
        compass={false}
        touchPitch={false}
        touchRotate={false}
        onPress={() => alSeleccionar(null)}
      >
        <Camera
          ref={camara}
          initialViewState={{ center: [CENTRO.lng, CENTRO.lat], zoom: 13 }}
          minZoom={9}
          maxZoom={19}
          maxBounds={LIMITES}
        />
        <Images images={MARCADORES} />
        {encendidas.map((capa) => (
          <CapaEnMapa
            key={capa.clave}
            capa={capa}
            elementos={capas[capa.clave]?.elementos ?? []}
            alElegir={(e) => elegir(capa, e)}
            alAcercar={irA}
          />
        ))}
        {conPosicion && <UserLocation />}
      </Map>

      <View style={estilos.superior} pointerEvents="box-none">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.pastillas}
        >
          {encendidas.map(({ clave, nombre, icono }) => (
            <Pastilla
              key={clave}
              flotante
              activa
              texto={nombre}
              icono={icono}
              cargando={capas[clave]?.fase === "cargando"}
              alPulsar={() => void gestor.alternar(clave)}
            />
          ))}
        </ScrollView>
        {avisos.map((aviso) => (
          <View key={aviso} style={estilos.aviso} accessibilityLiveRegion="polite">
            <Texto variante="nota" color={COLOR.marino}>
              {aviso}
            </Texto>
          </View>
        ))}
      </View>

      <View style={estilos.atribucion} pointerEvents="none">
        <Texto style={estilos.textoAtribucion}>{ATRIBUCION}</Texto>
      </View>
      <View style={estilos.botones}>
        <BotonRedondo
          estilo="flotante"
          icono="target"
          nombre="Ir a mi ubicación"
          alPulsar={() => void situarme()}
        />
        <BotonRedondo
          estilo="flotante"
          icono="layers"
          nombre="Capas"
          alPulsar={() => setPanelAbierto(true)}
        />
      </View>

      {capaElegida && elemento && (
        <Ficha
          key={`${capaElegida.clave}-${elemento.id}`}
          capa={capaElegida}
          elemento={elemento}
          alCerrar={() => alSeleccionar(null)}
        />
      )}
      <PanelCapas visible={panelAbierto} alCerrar={() => setPanelAbierto(false)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  oculta: { display: "none" },
  mapa: { flex: 1 },
  superior: { position: "absolute", left: 0, right: 0, top: 12, gap: 8 },
  pastillas: { paddingHorizontal: 12, gap: 8, paddingBottom: 4 },
  aviso: {
    marginHorizontal: 12,
    backgroundColor: COLOR["fondo-atencion"],
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  botones: { position: "absolute", right: 12, bottom: 20, gap: 12 },
  atribucion: {
    position: "absolute",
    left: 0,
    bottom: 0,
    backgroundColor: COLOR.crema,
    paddingHorizontal: 6,
    borderTopRightRadius: 6,
  },
  textoAtribucion: { fontSize: 11, lineHeight: 16 },
});
