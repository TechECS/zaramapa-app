import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { estaEncendida } from "../../dominio/configuracion";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, LETRA } from "../../marca/tema";
import { useConfiguracion } from "../servicios";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

export const PESTANAS = [
  { clave: "mapa", nombre: "Mapa", icono: "map" },
  { clave: "cerca", nombre: "Cerca", icono: "target" },
  { clave: "infografias", nombre: "Infografías", icono: "chart" },
  { clave: "alertas", nombre: "Alertas", icono: "bell" },
  { clave: "mas", nombre: "Más", icono: "info" },
] as const satisfies readonly { clave: string; nombre: string; icono: NombreIcono }[];

export type ClavePestana = (typeof PESTANAS)[number]["clave"];

interface Props {
  activa: ClavePestana;
  alCambiar: (clave: ClavePestana) => void;
}

export function BarraPestanas({ activa, alCambiar }: Props) {
  const { bottom } = useSafeAreaInsets();
  const configuracion = useConfiguracion();
  const pestanas = PESTANAS.filter(({ clave }) => estaEncendida(configuracion, clave));
  return (
    <View accessibilityRole="tablist" style={[estilos.barra, { paddingBottom: bottom }]}>
      {pestanas.map(({ clave, nombre, icono }) => {
        const elegida = clave === activa;
        const color = elegida ? COLOR["naranja-oscuro"] : COLOR["gris-texto"];
        return (
          <Pressable
            key={clave}
            accessibilityRole="tab"
            accessibilityState={{ selected: elegida }}
            onPress={() => alCambiar(clave)}
            style={estilos.pestana}
          >
            <View style={[estilos.marca, elegida && estilos.marcaActiva]} />
            <Icono nombre={icono} color={color} tamano={22} />
            <Texto
              color={color}
              style={[estilos.texto, elegida && estilos.textoActivo]}
              maxFontSizeMultiplier={1.3}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {nombre}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: "row",
    backgroundColor: COLOR.crema,
    borderTopWidth: 1,
    borderTopColor: COLOR.linea,
  },
  pestana: { flex: 1, minHeight: 58, alignItems: "center", justifyContent: "center", gap: 3 },
  marca: { position: "absolute", top: 0, width: 36, height: 3, borderRadius: 2 },
  marcaActiva: { backgroundColor: COLOR.naranja },
  texto: { fontSize: 12, lineHeight: 16 },
  textoActivo: { fontFamily: LETRA.negrita },
});
