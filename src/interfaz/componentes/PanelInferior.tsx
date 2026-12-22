import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLOR } from "../../marca/tema";
import { BotonRedondo } from "./BotonRedondo";
import { Texto } from "./Texto";

interface Props {
  titulo: string;
  visible: boolean;
  alCerrar: () => void;
  children: ReactNode;
}

/** Panel que sube desde abajo y se cierra con su botón, tocando fuera o con «Atrás». */
export function PanelInferior({ titulo, visible, alCerrar, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={alCerrar}>
      <Pressable style={estilos.fuera} onPress={alCerrar} accessibilityLabel={`Cerrar ${titulo}`} />
      <View style={[estilos.panel, { paddingBottom: bottom + 12 }]}>
        <View style={estilos.cabecera}>
          <Texto variante="titulo">{titulo}</Texto>
          <BotonRedondo icono="close" nombre="Cerrar" alPulsar={alCerrar} />
        </View>
        {children}
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fuera: { flex: 1 },
  panel: {
    maxHeight: "78%",
    backgroundColor: COLOR.crema,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 14,
    elevation: 16,
    boxShadow: "0 -6px 24px rgba(29,35,61,0.35)",
  },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
});
