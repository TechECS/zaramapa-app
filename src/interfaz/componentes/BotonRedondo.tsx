import { Pressable, StyleSheet } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";

interface Props {
  icono: NombreIcono;
  nombre: string;
  alPulsar: () => void;
  estilo?: "flotante" | "discreto" | "principal";
}

const ASPECTO = {
  flotante: { fondo: COLOR.marino, trazo: COLOR.blanco, lado: 52 },
  discreto: { fondo: COLOR.arena, trazo: COLOR.marino, lado: TOQUE },
  principal: { fondo: COLOR["naranja-oscuro"], trazo: COLOR.blanco, lado: TOQUE },
} as const;

export function BotonRedondo({ icono, nombre, alPulsar, estilo = "discreto" }: Props) {
  const { fondo, trazo, lado } = ASPECTO[estilo];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nombre}
      onPress={alPulsar}
      style={({ pressed }) => [
        estilos.boton,
        { width: lado, height: lado, borderRadius: lado / 2, backgroundColor: fondo },
        estilo === "flotante" && estilos.flotante,
        pressed && estilos.pulsado,
      ]}
    >
      <Icono nombre={icono} color={trazo} tamano={Math.round(lado * 0.44)} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: { alignItems: "center", justifyContent: "center" },
  flotante: {
    borderWidth: 2,
    borderColor: COLOR.crema,
    elevation: 4,
    boxShadow: "0 2px 6px rgba(29,35,61,0.4)",
  },
  pulsado: { opacity: 0.8 },
});
