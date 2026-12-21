import { StyleSheet, Text, View } from "react-native";
import type { Llegada } from "../../dominio/capa";
import { LED, LETRA } from "../../marca/tema";

interface Props {
  titulo: string;
  llegadas: Llegada[];
  vacio: string;
}

/** Panel de llegadas, como el de las estaciones. */
export function PanelLed({ titulo, llegadas, vacio }: Props) {
  const hora = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  return (
    <View style={estilos.panel}>
      <View style={estilos.fila}>
        <Text style={[estilos.texto, estilos.destino]}>{titulo}</Text>
        <Text style={estilos.texto}>{hora}</Text>
      </View>
      {!llegadas.length && <Text style={estilos.texto}>{vacio}</Text>}
      {llegadas.map(({ linea, destino, tiempos }, i) => (
        <View key={`${linea}-${destino}-${i}`} style={estilos.fila} accessible>
          <Text style={[estilos.texto, estilos.linea]}>{linea}</Text>
          <Text style={[estilos.texto, estilos.destino]} numberOfLines={2}>
            {destino}
          </Text>
          <Text style={estilos.texto}>
            {tiempos.length ? (
              tiempos.slice(0, 2).map((t, j) => (
                <Text key={j} style={t === "Ahora" && estilos.ahora}>
                  {j ? `  ${t}` : t}
                </Text>
              ))
            ) : (
              <Text>—</Text>
            )}
          </Text>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  panel: { backgroundColor: LED.fondo, borderRadius: 12, padding: 14, gap: 9 },
  fila: { flexDirection: "row", gap: 10, alignItems: "flex-start" },
  texto: { color: LED.texto, fontFamily: LETRA.media, fontSize: 15, lineHeight: 21 },
  linea: { color: LED.linea, minWidth: 34 },
  destino: { flex: 1 },
  ahora: { color: LED.ahora },
});
