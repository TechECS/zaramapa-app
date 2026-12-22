import { Linking, Pressable, StyleSheet } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

type Props = {
  texto: string;
  icono: NombreIcono;
  principal?: boolean;
} & ({ url: string } | { alPulsar: () => void });

export function BotonEnlace({ texto, icono, principal, ...destino }: Props) {
  const color = principal ? COLOR.blanco : COLOR.marino;
  return (
    <Pressable
      accessibilityRole={"url" in destino ? "link" : "button"}
      onPress={() => {
        if ("alPulsar" in destino) destino.alPulsar();
        else void Linking.openURL(destino.url).catch(() => undefined);
      }}
      style={({ pressed }) => [
        estilos.boton,
        { backgroundColor: principal ? COLOR["naranja-oscuro"] : COLOR.arena },
        pressed && estilos.pulsado,
      ]}
    >
      <Icono nombre={icono} color={color} tamano={18} />
      <Texto color={color} style={estilos.texto}>
        {texto}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  boton: {
    minHeight: TOQUE,
    borderRadius: TOQUE / 2,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  pulsado: { opacity: 0.8 },
  texto: { fontFamily: LETRA.media, fontSize: 14 },
});
