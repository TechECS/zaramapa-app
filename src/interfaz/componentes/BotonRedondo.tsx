import { Pressable, StyleSheet } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";

interface Props {
  icono: NombreIcono;
  nombre: string;
  alPulsar: () => void;
  estilo?: "discreto" | "principal";
}

const ASPECTO = {
  discreto: { fondo: COLOR.arena, trazo: COLOR.marino },
  principal: { fondo: COLOR["naranja-oscuro"], trazo: COLOR.blanco },
} as const;

export function BotonRedondo({ icono, nombre, alPulsar, estilo = "discreto" }: Props) {
  const { fondo, trazo } = ASPECTO[estilo];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nombre}
      onPress={alPulsar}
      style={({ pressed }) => [
        estilos.boton,
        { backgroundColor: fondo },
        pressed && estilos.pulsado,
      ]}
    >
      <Icono nombre={icono} color={trazo} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    width: TOQUE,
    height: TOQUE,
    borderRadius: TOQUE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { opacity: 0.8 },
});
