import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

interface Props {
  texto: string;
  activa: boolean;
  alPulsar: () => void;
  /** Nombre de un icono, que toma el color del texto, o un dibujo ya hecho. */
  icono?: NombreIcono | Exclude<ReactNode, string>;
  cargando?: boolean;
}

/** Botón que se enciende y se apaga: capas, combustibles y radios. */
export function Pastilla({ texto, activa, alPulsar, icono, cargando }: Props) {
  const color = activa ? COLOR.blanco : COLOR.marino;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: activa, busy: cargando }}
      onPress={alPulsar}
      style={({ pressed }) => [
        estilos.pastilla,
        { backgroundColor: activa ? COLOR["naranja-oscuro"] : COLOR.arena },
        pressed && estilos.pulsada,
      ]}
    >
      {cargando ? (
        <ActivityIndicator size="small" color={color} />
      ) : typeof icono === "string" ? (
        <Icono nombre={icono as NombreIcono} color={color} tamano={18} />
      ) : (
        icono
      )}
      <Texto style={estilos.texto} color={color}>
        {texto}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  pastilla: {
    minHeight: TOQUE,
    borderRadius: TOQUE / 2,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  pulsada: { opacity: 0.8 },
  texto: { fontFamily: LETRA.media, fontSize: 14 },
});
