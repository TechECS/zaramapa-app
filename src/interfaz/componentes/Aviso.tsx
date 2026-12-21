import { StyleSheet, View } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR } from "../../marca/tema";
import { BotonEnlace } from "./BotonEnlace";
import { Icono } from "./Icono";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

interface Props {
  icono: NombreIcono;
  titulo: string;
  texto: string;
  accion?: { texto: string; alPulsar: () => void };
  enlace?: { texto: string; url: string };
}

/** Pantalla sin contenido: qué pasa y qué se puede hacer. */
export function Aviso({ icono, titulo, texto, accion, enlace }: Props) {
  return (
    <View style={estilos.aviso}>
      <View style={estilos.circulo}>
        <Icono nombre={icono} color={COLOR.marino} tamano={30} />
      </View>
      <Texto variante="subtitulo" style={estilos.centrado}>
        {titulo}
      </Texto>
      <Texto style={estilos.centrado} color={COLOR["gris-texto"]}>
        {texto}
      </Texto>
      {accion && <Pastilla activa {...accion} />}
      {enlace && <BotonEnlace icono="arrow" {...enlace} />}
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: { alignItems: "center", gap: 12, paddingVertical: 40, paddingHorizontal: 16 },
  circulo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLOR["fondo-atencion"],
    alignItems: "center",
    justifyContent: "center",
  },
  centrado: { textAlign: "center" },
});
