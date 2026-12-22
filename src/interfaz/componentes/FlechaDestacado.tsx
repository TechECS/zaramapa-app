import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Destacado, Elemento } from "../../dominio/capa";
import { distancia, distanciaLegible } from "../../dominio/geografia";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { haciaFuera, type Vista } from "../mapa/vista";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

/** Hueco para los controles de arriba, los de la derecha y la atribución. */
const MARGENES = { arriba: 130, derecha: 76, abajo: 44, izquierda: 70 };
const AIRE = 8;

interface Props {
  destacado: Destacado;
  elemento: Elemento;
  vista: Vista;
  alPulsar: () => void;
}

/** Si lo más destacado queda fuera de la pantalla, señala desde el borde hacia dónde está. */
export function FlechaDestacado({ destacado, elemento, vista, alPulsar }: Props) {
  const [ancho, setAncho] = useState(0);
  const punta = haciaFuera(elemento, vista, MARGENES);
  if (!punta) return null;
  const mitad = ancho / 2 + AIRE;
  const x = Math.min(Math.max(punta.x, mitad), vista.ancho - mitad);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver en el mapa: ${destacado.titulo.toLowerCase()}, ${destacado.dato}`}
      onLayout={(e) => setAncho(e.nativeEvent.layout.width)}
      onPress={alPulsar}
      style={[
        estilos.flecha,
        { left: x - ancho / 2, top: punta.y - TOQUE / 2, opacity: ancho ? 1 : 0 },
      ]}
    >
      <View style={[estilos.circulo, { transform: [{ rotate: `${punta.giro}deg` }] }]}>
        <Icono nombre="arrow" color={COLOR.blanco} />
      </View>
      <Texto style={estilos.texto}>
        {destacado.titulo} <Texto style={estilos.dato}>{destacado.dato}</Texto> ·{" "}
        {distanciaLegible(distancia(vista.centro, elemento))}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  flecha: {
    position: "absolute",
    height: TOQUE,
    borderRadius: TOQUE / 2,
    paddingLeft: 5,
    paddingRight: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLOR.marino,
    elevation: 5,
    boxShadow: "0 2px 8px rgba(29,35,61,0.45)",
  },
  circulo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLOR.naranja,
    alignItems: "center",
    justifyContent: "center",
  },
  texto: { fontFamily: LETRA.media, fontSize: 13, lineHeight: 18, color: COLOR.blanco },
  dato: { fontFamily: LETRA.titulo, fontSize: 14, lineHeight: 18, color: COLOR.blanco },
});
