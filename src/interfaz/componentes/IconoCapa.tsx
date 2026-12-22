import { StyleSheet, View } from "react-native";
import type { Capa, Categoria } from "../../dominio/capa";
import { trazoSobre } from "../../marca/glifos";
import { COLOR } from "../../marca/tema";
import { Icono } from "./Icono";

/** Familias de iconos de la guía de marca. */
const FAMILIA: Record<Categoria, string> = {
  "Tráfico y aparcamiento": COLOR.naranja,
  Transporte: COLOR.marino,
  Servicios: COLOR.cielo,
  "Explorar Zaragoza": COLOR.amarillo,
};

export function IconoCapa({ capa, lado = 26 }: { capa: Capa; lado?: number }) {
  const fondo = FAMILIA[capa.categoria];
  return (
    <View
      style={[
        estilos.ficha,
        { width: lado, height: lado, borderRadius: lado * 0.3, backgroundColor: fondo },
      ]}
    >
      <Icono nombre={capa.icono} color={trazoSobre(fondo)} tamano={Math.round(lado * 0.64)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  ficha: { alignItems: "center", justifyContent: "center" },
});
