import { Pressable, StyleSheet, View } from "react-native";
import { COLOR, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

interface Props {
  texto: string;
  marcada: boolean;
  alCambiar: (marcada: boolean) => void;
}

export function Casilla({ texto, marcada, alCambiar }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: marcada }}
      onPress={() => alCambiar(!marcada)}
      style={estilos.fila}
    >
      <View style={[estilos.cuadro, marcada && estilos.marcado]}>
        {marcada && <Icono nombre="check" color={COLOR.blanco} tamano={18} />}
      </View>
      <Texto style={estilos.texto}>{texto}</Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: { minHeight: TOQUE, flexDirection: "row", alignItems: "center", gap: 12 },
  cuadro: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLOR["gris-texto"],
    backgroundColor: COLOR.blanco,
    alignItems: "center",
    justifyContent: "center",
  },
  marcado: { backgroundColor: COLOR["naranja-oscuro"], borderColor: COLOR["naranja-oscuro"] },
  texto: { flex: 1 },
});
