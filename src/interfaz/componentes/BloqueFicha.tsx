import { Image, StyleSheet, View } from "react-native";
import type { Bloque } from "../../dominio/capa";
import { COLOR } from "../../marca/tema";
import { PanelLed } from "./PanelLed";
import { Texto } from "./Texto";

export function BloqueFicha({ bloque }: { bloque: Bloque }) {
  switch (bloque.tipo) {
    case "panel":
      return <PanelLed {...bloque} />;
    case "imagen":
      return (
        <Image
          source={{ uri: bloque.url }}
          accessibilityLabel={bloque.descripcion}
          style={estilos.imagen}
          resizeMode="contain"
        />
      );
    case "texto":
      return <Texto variante="nota">{bloque.texto}</Texto>;
    case "filas":
      return (
        <View>
          {bloque.filas.map(({ etiqueta, valor }) => (
            <View key={etiqueta} style={estilos.fila} accessible>
              <Texto variante="nota" style={estilos.etiqueta}>
                {etiqueta}
              </Texto>
              <Texto variante="fuerte" style={estilos.valor}>
                {valor}
              </Texto>
            </View>
          ))}
        </View>
      );
  }
}

const estilos = StyleSheet.create({
  imagen: { width: "100%", aspectRatio: 4 / 3, borderRadius: 12, backgroundColor: COLOR.arena },
  fila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 16,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: COLOR.linea,
  },
  etiqueta: { flexShrink: 0, maxWidth: "45%" },
  valor: { flex: 1, textAlign: "right" },
});
