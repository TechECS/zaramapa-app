import { Linking, StyleSheet, Text } from "react-native";
import type { Trozo } from "../../dominio/infografia";
import { COLOR, LETRA } from "../../marca/tema";

/**
 * Trozos seguidos de un texto, con sus negritas y enlaces. Va dentro de un `Texto`, del que toman el tamaño, la letra y
 * el color: por eso son `Text`, sin estilo propio.
 */
export function TextoRico({ trozos }: { trozos: readonly Trozo[] }) {
  return trozos.map(({ texto, estilo, url }, i) =>
    url ? (
      <Text
        key={i}
        accessibilityRole="link"
        onPress={() => void Linking.openURL(url).catch(() => undefined)}
        style={estilos.enlace}
      >
        {texto}
      </Text>
    ) : (
      <Text key={i} style={estilo && estilos[estilo]}>
        {texto}
      </Text>
    ),
  );
}

const estilos = StyleSheet.create({
  negrita: { fontFamily: LETRA.negrita },
  cursiva: { fontStyle: "italic" },
  enlace: { color: COLOR["naranja-texto"], textDecorationLine: "underline" },
});
