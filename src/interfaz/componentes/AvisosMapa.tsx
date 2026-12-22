import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

export interface AvisoMapa {
  texto: string;
  fallo?: boolean;
}

/** Mensajes sobre el mapa. Cada uno se puede cerrar y vuelve si el problema reaparece. */
export function AvisosMapa({ avisos }: { avisos: AvisoMapa[] }) {
  return (
    <View style={estilos.avisos} pointerEvents="box-none">
      {avisos.map((aviso) => (
        <Mensaje key={aviso.texto} {...aviso} />
      ))}
    </View>
  );
}

function Mensaje({ texto, fallo }: AvisoMapa) {
  const [cerrado, setCerrado] = useState(false);
  if (cerrado) return null;
  return (
    <View style={[estilos.aviso, fallo && estilos.fallo]} accessibilityLiveRegion="polite">
      <Icono nombre={fallo ? "warn" : "info"} color={COLOR.blanco} tamano={18} />
      <Texto style={estilos.texto}>{texto}</Texto>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar aviso"
        onPress={() => setCerrado(true)}
        style={estilos.cerrar}
      >
        <Icono nombre="close" color={COLOR.blanco} tamano={16} />
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  avisos: { alignItems: "flex-start", gap: 6, marginHorizontal: 10 },
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 12,
    borderRadius: 12,
    backgroundColor: COLOR.marino,
    elevation: 5,
    boxShadow: "0 4px 16px rgba(29,35,61,0.4)",
  },
  fallo: { backgroundColor: COLOR["naranja-oscuro"] },
  texto: {
    flexShrink: 1,
    fontFamily: LETRA.media,
    fontSize: 14,
    lineHeight: 19,
    color: COLOR.blanco,
    paddingVertical: 8,
  },
  cerrar: { width: TOQUE, height: TOQUE, alignItems: "center", justifyContent: "center" },
});
