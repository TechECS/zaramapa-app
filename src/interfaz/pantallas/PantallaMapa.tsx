import { Camera, Images, Map, UserLocation, type CameraRef } from "@maplibre/maplibre-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import type { Elemento } from "../../dominio/capa";
import type { Encuadre } from "../../dominio/infografia";
import { CENTRO, ZONA, type Coordenada } from "../../dominio/geografia";
import { COLOR } from "../../marca/tema";
import { AvisosMapa, type AvisoMapa } from "../componentes/AvisosMapa";
import { ControlesMapa } from "../componentes/ControlesMapa";
import { Ficha } from "../componentes/Ficha";
import { FlechaDestacado } from "../componentes/FlechaDestacado";
import { PanelCapas } from "../componentes/PanelCapas";
import { PanelInfo } from "../componentes/PanelInfo";
import { SelectorOpcion } from "../componentes/SelectorOpcion";
import { Texto } from "../componentes/Texto";
import { CapaEnMapa } from "../mapa/CapaEnMapa";
import { BASES, type ClaveBase } from "../mapa/estilo";
import { GLIFOS, MARCADORES } from "../mapa/marcadores.generado";
import { centroConHueco, enPantalla, type Vista } from "../mapa/vista";
import { useEstadoCapas, useServicios } from "../servicios";

const ZOOM_INICIAL = 12;
const ZOOM_CERCA = 15;
/** Parte de abajo del mapa que tapa la ficha de un sitio. */
const PARTE_FICHA = 0.45;
const IMAGENES = { ...MARCADORES, ...GLIFOS };
const SIN_ELEMENTOS: readonly Elemento[] = [];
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
  /** Parte del mapa que pide otra pantalla. Cada objeto nuevo lo vuelve a llevar allí. */
  encuadre?: Encuadre;
  alSeleccionar: (seleccion: Seleccion | null) => void;
}

export function PantallaMapa({ visible, seleccion, encuadre, alSeleccionar }: Props) {
  const { catalogo, gestor, ubicacion } = useServicios();
  const { activas, capas } = useEstadoCapas();
  const camara = useRef<CameraRef>(null);
  const [panel, setPanel] = useState<"capas" | "info" | null>(null);
  const [base, setBase] = useState<ClaveBase>("mapa");
  const [conPosicion, setConPosicion] = useState(false);
  const [avisoPosicion, setAvisoPosicion] = useState<AvisoMapa | null>(null);
  const [vista, setVista] = useState<Vista>({
    centro: CENTRO,
    zoom: ZOOM_INICIAL,
    ancho: 0,
    alto: 0,
  });

  const irA = useCallback(({ lat, lng }: Coordenada, zoom: number) => {
    camara.current?.easeTo({ center: [lng, lat], zoom, duration: 500 });
  }, []);

  /** Abre la ficha de un sitio y lo deja a la vista por encima de ella. */
  const mostrar = (
    clave: string,
    elemento: Elemento,
    zoom = vista.zoom,
    lugar: Coordenada = elemento,
  ) => {
    const { y } = enPantalla(lugar, vista);
    const tapado = y > vista.alto * (1 - PARTE_FICHA);
    if (zoom !== vista.zoom || tapado)
      irA(centroConHueco(lugar, zoom, (vista.alto * PARTE_FICHA) / 2), zoom);
    enfocado.current = elemento.id;
    alSeleccionar({ clave, elemento });
  };

  // Lo elegido en «Cerca» llega desde otra pantalla: hay que llevar el mapa hasta allí
  const enfocado = useRef<string | null>(null);
  useEffect(() => {
    if (seleccion && seleccion.elemento.id !== enfocado.current)
      irA(
        centroConHueco(seleccion.elemento, ZOOM_CERCA, (vista.alto * PARTE_FICHA) / 2),
        ZOOM_CERCA,
      );
    enfocado.current = seleccion?.elemento.id ?? null;
    // Solo al cambiar la selección: mover el mapa después no debe devolverlo a ella
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seleccion, irA]);

  useEffect(() => {
    if (encuadre) irA(encuadre.centro, encuadre.zoom);
  }, [encuadre, irA]);

  useEffect(() => {
    if (!visible || !seleccion) return;
    const oyente = BackHandler.addEventListener("hardwareBackPress", () => {
      alSeleccionar(null);
      return true;
    });
    return () => oyente.remove();
  }, [visible, seleccion, alSeleccionar]);

  const situarme = async () => {
    setAvisoPosicion({ texto: "Buscando tu ubicación…" });
    const resultado = await ubicacion.actual();
    if (resultado.estado === "ok") {
      setAvisoPosicion(null);
      setConPosicion(true);
      irA(resultado.posicion, ZOOM_CERCA);
    } else {
      setAvisoPosicion({
        texto:
          resultado.estado === "sin-permiso"
            ? "Para situarte en el mapa, da permiso de ubicación a ZaraMapa en los ajustes del teléfono."
            : "No sabemos dónde estás. Comprueba que la ubicación del teléfono está encendida.",
        fallo: true,
      });
    }
  };

  const encendidas = catalogo.todas().filter((c) => activas.includes(c.clave));
  const cargando = encendidas.some((c) => capas[c.clave]?.fase === "cargando");
  const avisos = encendidas.flatMap((c): AvisoMapa[] => {
    const estado = capas[c.clave];
    if (estado?.fase === "error") return [{ texto: `${c.nombre}: ${estado.error}`, fallo: true }];
    return estado?.aviso ? [{ texto: estado.aviso }] : [];
  });
  const destacados = encendidas.flatMap((capa) => {
    const { destacado, elementos } = capas[capa.clave] ?? {};
    const sitio = destacado && elementos?.find((e) => e.id === destacado.id);
    return sitio ? [{ capa, destacado, sitio }] : [];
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
        mapStyle={BASES[base].estilo}
        androidView="texture"
        attribution={false}
        logo={false}
        compass={false}
        touchPitch={false}
        touchRotate={false}
        onPress={() => alSeleccionar(null)}
        onLayout={({ nativeEvent: { layout } }) =>
          setVista((v) => ({ ...v, ancho: layout.width, alto: layout.height }))
        }
        onRegionDidChange={({ nativeEvent: { center, zoom } }) =>
          setVista((v) => ({ ...v, centro: { lng: center[0], lat: center[1] }, zoom }))
        }
      >
        <Camera
          ref={camara}
          initialViewState={{ center: [CENTRO.lng, CENTRO.lat], zoom: ZOOM_INICIAL }}
          minZoom={9}
          maxZoom={19}
          maxBounds={LIMITES}
        />
        <Images images={IMAGENES} />
        {/* La última que se dibuja queda encima: la primera del catálogo */}
        {encendidas.toReversed().map((capa) => (
          <CapaEnMapa
            key={capa.clave}
            capa={capa}
            elementos={capas[capa.clave]?.elementos ?? SIN_ELEMENTOS}
            destacado={capas[capa.clave]?.destacado?.id}
            alElegir={(e, lugar) => mostrar(capa.clave, e, undefined, lugar)}
            alAcercar={irA}
          />
        ))}
        {conPosicion && <UserLocation />}
      </Map>

      {!elemento &&
        vista.alto > 0 &&
        destacados.map(({ capa, destacado, sitio }) => (
          <FlechaDestacado
            key={capa.clave}
            destacado={destacado}
            elemento={sitio}
            vista={vista}
            alPulsar={() => mostrar(capa.clave, sitio, Math.max(vista.zoom, ZOOM_CERCA))}
          />
        ))}

      <View style={estilos.superior} pointerEvents="box-none">
        <View style={estilos.selectores} pointerEvents="box-none">
          {encendidas
            .filter((c) => c.opciones)
            .map((capa) => (
              <SelectorOpcion
                key={capa.clave}
                capa={capa}
                elegida={capas[capa.clave]?.opcion}
                alElegir={(opcion) => void gestor.elegirOpcion(capa.clave, opcion)}
              />
            ))}
        </View>
        <ControlesMapa
          activas={activas.length}
          cargando={cargando}
          alAbrirCapas={() => setPanel("capas")}
          alAbrirInfo={() => setPanel("info")}
          alSituar={() => void situarme()}
        />
      </View>

      <View style={estilos.inferior} pointerEvents="box-none">
        <AvisosMapa avisos={avisoPosicion ? [...avisos, avisoPosicion] : avisos} />
        <View style={estilos.atribucion} pointerEvents="none">
          <Texto style={estilos.textoAtribucion}>{BASES[base].atribucion}</Texto>
        </View>
      </View>

      {capaElegida && elemento && (
        <Ficha
          key={`${capaElegida.clave}-${elemento.id}`}
          capa={capaElegida}
          elemento={elemento}
          alCerrar={() => alSeleccionar(null)}
        />
      )}
      <PanelCapas
        visible={panel === "capas"}
        base={base}
        alElegirBase={setBase}
        alCerrar={() => setPanel(null)}
      />
      <PanelInfo
        visible={panel === "info"}
        alVer={(capa, e) => {
          setPanel(null);
          mostrar(capa.clave, e, Math.max(vista.zoom, ZOOM_CERCA));
        }}
        alCerrar={() => setPanel(null)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  oculta: { display: "none" },
  mapa: { flex: 1 },
  superior: {
    position: "absolute",
    left: 10,
    right: 10,
    top: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  selectores: { gap: 8 },
  inferior: { position: "absolute", left: 0, right: 0, bottom: 0, gap: 8 },
  atribucion: {
    alignSelf: "flex-start",
    backgroundColor: COLOR.crema,
    paddingHorizontal: 6,
    borderTopRightRadius: 6,
  },
  textoAtribucion: { fontSize: 11, lineHeight: 16 },
});
