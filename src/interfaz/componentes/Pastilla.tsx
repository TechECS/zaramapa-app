import { ActivityIndicator, Pressable, StyleSheet } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

interface Props {
  texto: string;
  activa: boolean;
  alPulsar: () => void;
  icono?: NombreIcono;
  cargando?: boolean;
  flotante?: boolean;
}

/** Botón que se enciende y se apaga: capas, combustibles y radios. */
export function Pastilla({ texto, activa, alPulsar, icono, cargando, flotante }: Props) {
  const color = activa ? COLOR.blanco : COLOR.marino;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: activa, busy: cargando }}
      onPress={alPulsar}
      style={({ pressed }) => [
        estilos.pastilla,
        {
          backgroundColor: activa ? COLOR["naranja-oscuro"] : flotante ? COLOR.crema : COLOR.arena,
        },
        flotante && estilos.flotante,
        pressed && estilos.pulsada,
      ]}
    >
      {cargando ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        icono && <Icono nombre={icono} color={color} tamano={18} />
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
  flotante: { elevation: 3, boxShadow: "0 1px 5px rgba(29,35,61,0.35)" },
  pulsada: { opacity: 0.8 },
  texto: { fontFamily: LETRA.media, fontSize: 14 },
});
