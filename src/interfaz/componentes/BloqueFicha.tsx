import { Image, StyleSheet, View } from "react-native";
import type { Bloque } from "../../dominio/capa";
import { BORDE_TONO, COLOR, FONDO_TONO } from "../../marca/tema";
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
          {bloque.filas.map(({ etiqueta, valor, resalte }) => (
            <View
              key={etiqueta}
              accessible
              style={[
                estilos.fila,
                resalte && [
                  estilos.resaltada,
                  { backgroundColor: FONDO_TONO[resalte], borderLeftColor: BORDE_TONO[resalte] },
                ],
              ]}
            >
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
  resaltada: {
    borderTopColor: "transparent",
    borderLeftWidth: 3,
    borderRadius: 8,
    marginHorizontal: -8,
    paddingLeft: 5,
    paddingRight: 8,
  },
  etiqueta: { flexShrink: 0, maxWidth: "45%" },
  valor: { flex: 1, textAlign: "right" },
});
