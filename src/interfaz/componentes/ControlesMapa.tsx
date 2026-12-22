import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

interface Props {
  activas: number;
  cargando: boolean;
  alAbrirCapas: () => void;
  alAbrirInfo: () => void;
  alSituar: () => void;
}

/** «Capas», con cuántas hay encendidas, y debajo la leyenda y la ubicación. */
export function ControlesMapa({ activas, cargando, alAbrirCapas, alAbrirInfo, alSituar }: Props) {
  return (
    <View style={estilos.controles} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Capas"
        accessibilityValue={{ text: `${activas} activas` }}
        accessibilityState={{ busy: cargando }}
        onPress={alAbrirCapas}
        style={({ pressed }) => [estilos.capas, pressed && estilos.pulsado]}
      >
        {cargando ? (
          <ActivityIndicator size="small" color={COLOR.blanco} />
        ) : (
          <Icono nombre="layers" color={COLOR.blanco} />
        )}
        <Texto style={estilos.texto}>Capas</Texto>
        {activas > 0 && (
          <View style={estilos.cuenta}>
            <Texto style={estilos.numero}>{activas}</Texto>
          </View>
        )}
      </Pressable>
      <View style={estilos.capsula}>
        <Herramienta icono="info" nombre="Leyenda e información" alPulsar={alAbrirInfo} />
        <Herramienta icono="target" nombre="Ir a mi ubicación" alPulsar={alSituar} />
      </View>
    </View>
  );
}

interface PropsHerramienta {
  icono: NombreIcono;
  nombre: string;
  alPulsar: () => void;
}

const Herramienta = ({ icono, nombre, alPulsar }: PropsHerramienta) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={nombre}
    onPress={alPulsar}
    style={({ pressed }) => [estilos.herramienta, pressed && estilos.pulsado]}
  >
    <Icono nombre={icono} color={COLOR.blanco} tamano={22} />
  </Pressable>
);

const SOMBRA = "0 2px 10px rgba(29,35,61,0.4)";
const estilos = StyleSheet.create({
  controles: { alignItems: "flex-end", gap: 10 },
  capas: {
    minHeight: TOQUE,
    borderRadius: TOQUE / 2,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLOR.marino,
    elevation: 5,
    boxShadow: SOMBRA,
  },
  texto: { fontFamily: LETRA.titulo2, fontSize: 15, color: COLOR.blanco },
  cuenta: {
    minWidth: 20,
    borderRadius: 10,
    paddingHorizontal: 6,
    backgroundColor: COLOR.amarillo,
    alignItems: "center",
  },
  numero: { fontFamily: LETRA.negrita, fontSize: 12, lineHeight: 18 },
  capsula: {
    padding: 4,
    borderRadius: 28,
    backgroundColor: COLOR.marino,
    elevation: 5,
    boxShadow: SOMBRA,
  },
  herramienta: {
    width: TOQUE,
    height: TOQUE,
    borderRadius: TOQUE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { backgroundColor: COLOR["naranja-oscuro"] },
});
