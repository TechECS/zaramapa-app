import { useMemo } from "react";
import { Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import type { Figura } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { web } from "../entorno";
import { BotonRedondo } from "./BotonRedondo";
import { paginaVisor } from "./paginaVisor";

interface Props {
  figura: Figura;
  visible: boolean;
  alCerrar: () => void;
}

/** Figura a pantalla completa: se pellizca para ampliarla y se arrastra en cualquier dirección. */
export function VisorFigura({ figura, visible, alCerrar }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const pagina = useMemo(() => ({ html: paginaVisor(figura), baseUrl: `${web}/` }), [figura]);
  return (
    <Modal visible={visible} animationType="fade" onRequestClose={alCerrar}>
      <View style={[estilos.fondo, { paddingTop: top }]}>
        <WebView
          source={pagina}
          style={estilos.pagina}
          overScrollMode="never"
          setSupportMultipleWindows={false}
          // La página no tiene enlaces: solo se carga a sí misma
          onShouldStartLoadWithRequest={({ url }) => url === `${web}/` || url === "about:blank"}
        />
        <View style={[estilos.cerrar, { bottom: bottom + 16 }]}>
          <BotonRedondo
            estilo="principal"
            icono="close"
            nombre="Cerrar la imagen"
            alPulsar={alCerrar}
          />
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: COLOR.crema },
  pagina: { flex: 1, backgroundColor: COLOR.crema },
  cerrar: { position: "absolute", right: 16 },
});
