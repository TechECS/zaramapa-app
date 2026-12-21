import { Image, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLOR, LETRA } from "../../marca/tema";
import { ACENTO, esPruebas } from "../entorno";
import { Texto } from "./Texto";

export function Cabecera() {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[estilos.cabecera, { paddingTop: top + 8 }]}>
      <Image
        source={require("../../../assets/marca/logo.png")}
        accessibilityLabel="ZaraMapa"
        style={estilos.logo}
        resizeMode="contain"
      />
      {esPruebas && (
        <View style={estilos.pruebas}>
          <Texto style={estilos.textoPruebas}>Pruebas</Texto>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: COLOR.marino,
    borderBottomWidth: 3,
    borderBottomColor: ACENTO,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logo: { height: 36 },
  pruebas: {
    backgroundColor: COLOR.amarillo,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  textoPruebas: { fontFamily: LETRA.negrita, fontSize: 12, lineHeight: 17 },
});
