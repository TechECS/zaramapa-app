import { StyleSheet, Text, type TextProps } from "react-native";
import { COLOR, LETRA } from "../../marca/tema";

type Variante = "titulo" | "subtitulo" | "cuerpo" | "fuerte" | "nota" | "seccion";

interface Props extends TextProps {
  variante?: Variante;
  color?: string;
}

export function Texto({ variante = "cuerpo", color, style, ...resto }: Props) {
  return (
    <Text
      accessibilityRole={variante === "titulo" || variante === "seccion" ? "header" : undefined}
      {...resto}
      style={[estilos.base, estilos[variante], color ? { color } : null, style]}
    />
  );
}

const estilos = StyleSheet.create({
  base: { color: COLOR.marino },
  titulo: { fontFamily: LETRA.titulo, fontSize: 24, lineHeight: 30 },
  subtitulo: { fontFamily: LETRA.titulo2, fontSize: 19, lineHeight: 25 },
  cuerpo: { fontFamily: LETRA.texto, fontSize: 15, lineHeight: 21 },
  fuerte: { fontFamily: LETRA.media, fontSize: 15, lineHeight: 21 },
  nota: { fontFamily: LETRA.texto, fontSize: 13, lineHeight: 18, color: COLOR["gris-texto"] },
  seccion: {
    fontFamily: LETRA.negrita,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    color: COLOR["gris-texto"],
  },
});
