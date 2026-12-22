import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { crearServicios } from "./src/composicion";
import { estaEncendida } from "./src/dominio/configuracion";
import type { Encuadre, Infografia, MapaDePost } from "./src/dominio/infografia";
import { AvisoVersion } from "./src/interfaz/componentes/AvisoVersion";
import { BarraPestanas, type ClavePestana } from "./src/interfaz/componentes/BarraPestanas";
import { Cabecera } from "./src/interfaz/componentes/Cabecera";
import { PantallaAlertas } from "./src/interfaz/pantallas/PantallaAlertas";
import { PantallaCerca } from "./src/interfaz/pantallas/PantallaCerca";
import { PantallaInfografias } from "./src/interfaz/pantallas/PantallaInfografias";
import { PantallaMapa, type Seleccion } from "./src/interfaz/pantallas/PantallaMapa";
import { PantallaMas } from "./src/interfaz/pantallas/PantallaMas";
import { PantallaPost } from "./src/interfaz/pantallas/PantallaPost";
import { ProveedorServicios, useConfiguracion } from "./src/interfaz/servicios";
import { COLOR, FUENTES } from "./src/marca/tema";

const REVISION_MS = 15_000;

void SplashScreen.preventAutoHideAsync();
const servicios = crearServicios();

export default function App() {
  return (
    <SafeAreaProvider>
      <ProveedorServicios servicios={servicios}>
        <Secciones />
      </ProveedorServicios>
    </SafeAreaProvider>
  );
}

function Secciones() {
  const [listas, fallo] = useFonts(FUENTES);
  const [elegida, setPestana] = useState<ClavePestana>("mapa");
  // Si apagan a distancia la sección que se está viendo, se vuelve al mapa
  const pestana = estaEncendida(useConfiguracion(), elegida) ? elegida : "mapa";
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [encuadre, setEncuadre] = useState<Encuadre>();
  const [abierta, setAbierta] = useState<Infografia | null>(null);
  const cerrarPost = useCallback(() => setAbierta(null), []);
  const [avisosAbiertos, setAvisosAbiertos] = useState(0);
  const preparada = listas || !!fallo; // sin la letra de la marca, la app funciona con la del sistema

  useEffect(() => {
    if (preparada) void SplashScreen.hideAsync();
  }, [preparada]);

  useEffect(() => {
    const { configuracion, gestor } = servicios;
    void configuracion.iniciar();
    void gestor.iniciar();
    const siVisible = () => {
      if (AppState.currentState !== "active") return;
      void configuracion.actualizar();
      void gestor.refrescarCaducadas();
    };
    const reloj = setInterval(siVisible, REVISION_MS);
    const oyente = AppState.addEventListener("change", siVisible);
    return () => {
      clearInterval(reloj);
      oyente.remove();
    };
  }, []);

  useEffect(() => {
    const { notificaciones } = servicios;
    void notificaciones.iniciar();
    // El permiso se puede cambiar en los ajustes de Android mientras la app está en segundo plano
    const oyente = AppState.addEventListener("change", (estado) => {
      if (estado === "active") void notificaciones.revisarPermiso();
    });
    const dejarDeEscuchar = notificaciones.alTocar(({ seccion }) => {
      setPestana(seccion);
      setAbierta(null);
      setAvisosAbiertos((n) => n + 1);
    });
    return () => {
      oyente.remove();
      dejarDeEscuchar();
    };
  }, []);

  if (!preparada) return null;

  const abrirEnMapa = (sitio: Seleccion) => {
    setSeleccion(sitio);
    setPestana("mapa");
  };
  const verMapa = ({ capas, encuadre: pedido }: MapaDePost) => {
    void servicios.gestor.mostrarSolo(capas);
    setSeleccion(null);
    // Una copia, para que el mapa vuelva allí aunque se repita el mismo post
    if (pedido) setEncuadre({ ...pedido });
    setPestana("mapa");
  };
  // Del mapa se vuelve al post; tocando otra vez su pestaña, a la lista
  const cambiarPestana = (clave: ClavePestana) => {
    if (clave === pestana) cerrarPost();
    setPestana(clave);
  };

  return (
    <>
      <StatusBar style="light" />
      <View style={estilos.app}>
        <Cabecera />
        <AvisoVersion />
        <View style={estilos.pantalla}>
          {/* El mapa no se desmonta al cambiar de pestaña: conserva la posición y lo ya cargado */}
          <PantallaMapa
            visible={pestana === "mapa"}
            seleccion={seleccion}
            encuadre={encuadre}
            alSeleccionar={setSeleccion}
          />
          {pestana === "cerca" && <PantallaCerca alElegir={abrirEnMapa} />}
          {/* Cambiar la clave la vuelve a cargar: así sale lo recién publicado aunque ya estuviera abierta */}
          {pestana === "infografias" && !abierta?.post && (
            <PantallaInfografias key={avisosAbiertos} alAbrir={setAbierta} />
          )}
          {pestana === "infografias" && abierta?.post && (
            <PantallaPost
              infografia={abierta}
              post={abierta.post}
              alVerMapa={verMapa}
              alVolver={cerrarPost}
            />
          )}
          {pestana === "alertas" && <PantallaAlertas />}
          {pestana === "mas" && <PantallaMas />}
        </View>
        <BarraPestanas activa={pestana} alCambiar={cambiarPestana} />
      </View>
    </>
  );
}

const estilos = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLOR.crema },
  pantalla: { flex: 1 },
});
