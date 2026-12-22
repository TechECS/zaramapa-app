import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { COLOR, TOQUE } from "../../marca/tema";
import { useVersionNueva } from "../servicios";
import { BotonEnlace } from "./BotonEnlace";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

/** Avisa de que hay una versión nueva. Al cerrarlo no vuelve hasta abrir otra vez la app; el enlace sigue en «Más». */
export function AvisoVersion() {
  const descarga = useVersionNueva();
  const [cerrado, setCerrado] = useState(false);
  if (!descarga || cerrado) return null;
  return (
    <View style={estilos.aviso} accessibilityLiveRegion="polite">
      <Texto variante="fuerte" style={estilos.texto}>
        Hay una versión nueva
      </Texto>
      <BotonEnlace principal texto="Descargar" icono="arrow" url={descarga} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar aviso"
        onPress={() => setCerrado(true)}
        style={estilos.cerrar}
      >
        <Icono nombre="close" color={COLOR.marino} tamano={16} />
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 16,
    paddingVertical: 6,
    backgroundColor: COLOR["fondo-atencion"],
  },
  texto: { flex: 1 },
  cerrar: { width: TOQUE, height: TOQUE, alignItems: "center", justifyContent: "center" },
});
