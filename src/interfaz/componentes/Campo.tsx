import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Texto } from "./Texto";

interface Props extends TextInputProps {
  nombre: string;
}

/** Campo de texto con su nombre encima. */
export function Campo({ nombre, multiline, ...resto }: Props) {
  return (
    <View style={estilos.grupo}>
      <Texto variante="fuerte">{nombre}</Texto>
      <TextInput
        accessibilityLabel={nombre}
        placeholderTextColor={COLOR["gris-texto"]}
        multiline={multiline}
        {...resto}
        style={[estilos.campo, multiline && estilos.alto]}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 6 },
  campo: {
    minHeight: TOQUE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.gris,
    backgroundColor: COLOR.blanco,
    color: COLOR.marino,
    fontFamily: LETRA.texto,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  alto: { minHeight: 80, textAlignVertical: "top" },
});
