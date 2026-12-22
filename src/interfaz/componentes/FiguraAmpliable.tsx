import { useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import type { Figura } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";
import { VisorFigura } from "./VisorFigura";

/** Imagen con su pie. Al tocarla se abre en el visor. */
export function FiguraAmpliable({ figura }: { figura: Figura }) {
  const { imagen, descripcion, pie } = figura;
  const [ampliada, setAmpliada] = useState(false);
  const [medida, setMedida] = useState(4 / 3);
  const proporcion = figura.proporcion ?? medida;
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
      <VisorFigura figura={figura} visible={ampliada} alCerrar={() => setAmpliada(false)} />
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
});
