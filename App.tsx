import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { crearServicios } from "./src/composicion";
import { BarraPestanas, type ClavePestana } from "./src/interfaz/componentes/BarraPestanas";
import { Cabecera } from "./src/interfaz/componentes/Cabecera";
import { PantallaAlertas } from "./src/interfaz/pantallas/PantallaAlertas";
import { PantallaCerca } from "./src/interfaz/pantallas/PantallaCerca";
import { PantallaInfografias } from "./src/interfaz/pantallas/PantallaInfografias";
import { PantallaMapa, type Seleccion } from "./src/interfaz/pantallas/PantallaMapa";
import { PantallaMas } from "./src/interfaz/pantallas/PantallaMas";
import { ProveedorServicios } from "./src/interfaz/servicios";
import { COLOR, FUENTES } from "./src/marca/tema";

const REVISION_MS = 15_000;

void SplashScreen.preventAutoHideAsync();
const servicios = crearServicios();

export default function App() {
  const [listas, fallo] = useFonts(FUENTES);
  const [pestana, setPestana] = useState<ClavePestana>("mapa");
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  const [avisosAbiertos, setAvisosAbiertos] = useState(0);
  const preparada = listas || !!fallo; // sin la letra de la marca, la app funciona con la del sistema

  useEffect(() => {
    if (preparada) void SplashScreen.hideAsync();
  }, [preparada]);

  useEffect(() => {
    const { gestor } = servicios;
    void gestor.iniciar();
    const siVisible = () => {
      if (AppState.currentState === "active") void gestor.refrescarCaducadas();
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
      setAvisosAbiertos((n) => n + 1);
    });
    return () => {
      oyente.remove();
      dejarDeEscuchar();
    };
  }, []);

  if (!preparada) return null;

  const abrirEnMapa = (elegida: Seleccion) => {
    setSeleccion(elegida);
    setPestana("mapa");
  };

  return (
    <SafeAreaProvider>
      <ProveedorServicios servicios={servicios}>
        <StatusBar style="light" />
        <View style={estilos.app}>
          <Cabecera />
          <View style={estilos.pantalla}>
            {/* El mapa no se desmonta al cambiar de pestaña: conserva la posición y lo ya cargado */}
            <PantallaMapa
              visible={pestana === "mapa"}
              seleccion={seleccion}
              alSeleccionar={setSeleccion}
            />
            {pestana === "cerca" && <PantallaCerca alElegir={abrirEnMapa} />}
            {/* Cambiar la clave la vuelve a cargar: así sale lo recién publicado aunque ya estuviera abierta */}
            {pestana === "infografias" && <PantallaInfografias key={avisosAbiertos} />}
            {pestana === "alertas" && <PantallaAlertas />}
            {pestana === "mas" && <PantallaMas />}
          </View>
          <BarraPestanas activa={pestana} alCambiar={setPestana} />
        </View>
      </ProveedorServicios>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLOR.crema },
  pantalla: { flex: 1 },
});
