import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Capa } from "../../dominio/capa";
import { COLOR, LETRA, TOQUE } from "../../marca/tema";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

interface Props {
  capa: Capa;
  elegida?: string;
  alElegir: (opcion: string) => void;
}

/** Variante de una capa (el combustible): plegado enseña la elegida y al tocarlo salen todas. */
export function SelectorOpcion({ capa, elegida, alElegir }: Props) {
  const [abierto, setAbierto] = useState(false);
  const opciones = capa.opciones ?? [];
  const nombre = opciones.find((o) => o.clave === elegida)?.nombre ?? opciones[0]?.nombre;
  return (
    <View style={[estilos.selector, abierto && estilos.abierto]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={`${capa.nombre}: ${nombre}. Cambiar`}
        onPress={() => setAbierto(!abierto)}
        style={estilos.cabecera}
      >
        <View style={estilos.circulo}>
          <Icono nombre={capa.icono} color={COLOR.blanco} tamano={18} />
        </View>
        <Texto style={estilos.nombre}>{nombre}</Texto>
        <Texto style={estilos.flecha}>{abierto ? "▴" : "▾"}</Texto>
      </Pressable>
      {abierto && (
        <View style={estilos.opciones}>
          {opciones.map((o) => {
            const activa = o.clave === elegida;
            return (
              <Pressable
                key={o.clave}
                accessibilityRole="radio"
                accessibilityState={{ checked: activa }}
                onPress={() => {
                  setAbierto(false);
                  alElegir(o.clave);
                }}
                style={[estilos.opcion, activa && estilos.elegida]}
              >
                <Texto style={estilos.textoOpcion} color={activa ? COLOR.blanco : COLOR.marino}>
                  {o.nombre}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  selector: {
    backgroundColor: COLOR.crema,
    borderRadius: TOQUE / 2,
    elevation: 5,
    boxShadow: "0 3px 12px rgba(29,35,61,0.32)",
    alignSelf: "flex-start",
  },
  abierto: { borderRadius: 16, width: 236, borderTopWidth: 3, borderTopColor: COLOR.naranja },
  cabecera: {
    minHeight: TOQUE,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingLeft: 6,
    paddingRight: 14,
  },
  circulo: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLOR.naranja,
    alignItems: "center",
    justifyContent: "center",
  },
  nombre: { fontFamily: LETRA.titulo2, fontSize: 15 },
  flecha: { fontSize: 13, color: COLOR["gris-texto"], marginLeft: "auto" },
  opciones: { flexDirection: "row", flexWrap: "wrap", gap: 6, padding: 10, paddingTop: 4 },
  opcion: {
    width: 105,
    minHeight: TOQUE,
    borderRadius: 10,
    backgroundColor: COLOR.arena,
    alignItems: "center",
    justifyContent: "center",
  },
  elegida: { backgroundColor: COLOR["naranja-oscuro"] },
  textoOpcion: { fontFamily: LETRA.media, fontSize: 13, textAlign: "center" },
});
