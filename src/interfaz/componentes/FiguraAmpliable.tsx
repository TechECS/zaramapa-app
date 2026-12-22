import { useState } from "react";
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Figura } from "../../dominio/infografia";
import { COLOR, TOQUE } from "../../marca/tema";
import { BotonRedondo } from "./BotonRedondo";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

const AMPLIACION = 2.5;

/** Imagen con su pie. Al tocarla se ve en grande y se recorre con el dedo. */
export function FiguraAmpliable({ figura }: { figura: Figura }) {
  const { imagen, descripcion, pie } = figura;
  const [ampliada, setAmpliada] = useState(false);
  const [medida, setMedida] = useState(4 / 3);
  const proporcion = figura.proporcion ?? medida;
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={estilos.figura}>
      <Pressable
        accessibilityRole="imagebutton"
        accessibilityLabel={descripcion}
        accessibilityHint="La amplía"
        onPress={() => setAmpliada(true)}
      >
        <Image
          source={{ uri: imagen }}
          onLoad={({ nativeEvent: { source } }) => {
            if (source?.width && source.height) setMedida(source.width / source.height);
          }}
          style={[estilos.imagen, { aspectRatio: proporcion }]}
        />
        <View style={estilos.ampliar}>
          <Icono nombre="image" color={COLOR.blanco} tamano={16} />
          <Texto variante="nota" color={COLOR.blanco}>
            Ampliar
          </Texto>
        </View>
      </Pressable>
      {!!pie && <Texto variante="nota">{pie}</Texto>}
      <Modal visible={ampliada} animationType="fade" onRequestClose={() => setAmpliada(false)}>
        <View style={estilos.fondo}>
          <ScrollView
            contentContainerStyle={{ paddingTop: top, paddingBottom: bottom + TOQUE * 2 }}
          >
            <ScrollView horizontal>
              <Image
                source={{ uri: imagen }}
                accessibilityLabel={descripcion}
                resizeMethod="none"
                style={{ width: width * AMPLIACION, aspectRatio: proporcion }}
              />
            </ScrollView>
          </ScrollView>
          <View style={[estilos.cerrar, { bottom: bottom + 16 }]}>
            <BotonRedondo
              estilo="principal"
              icono="close"
              nombre="Cerrar la imagen"
              alPulsar={() => setAmpliada(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  figura: { gap: 8 },
  imagen: {
    width: "100%",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.linea,
    backgroundColor: COLOR.arena,
  },
  ampliar: {
    position: "absolute",
    right: 10,
    bottom: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLOR.blanco,
    backgroundColor: COLOR.marino,
  },
  fondo: { flex: 1, backgroundColor: COLOR.crema },
  cerrar: { position: "absolute", right: 16 },
});
