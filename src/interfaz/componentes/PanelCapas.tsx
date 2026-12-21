import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLOR, TOQUE } from "../../marca/tema";
import { useEstadoCapas, useServicios } from "../servicios";
import { BotonEnlace } from "./BotonEnlace";
import { BotonRedondo } from "./BotonRedondo";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

const SECCIONES = ["Día a día", "Explorar Zaragoza"] as const;

interface Props {
  visible: boolean;
  alCerrar: () => void;
}

export function PanelCapas({ visible, alCerrar }: Props) {
  const [seccion, setSeccion] = useState<(typeof SECCIONES)[number]>("Día a día");
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={alCerrar}>
      <Pressable style={estilos.fuera} onPress={alCerrar} accessibilityLabel="Cerrar las capas" />
      <View style={[estilos.panel, { paddingBottom: bottom + 12 }]}>
        <View style={estilos.cabecera}>
          <Texto variante="titulo">Capas</Texto>
          <BotonRedondo icono="close" nombre="Cerrar" alPulsar={alCerrar} />
        </View>
        <View style={estilos.secciones} accessibilityRole="tablist">
          {SECCIONES.map((nombre) => (
            <Pressable
              key={nombre}
              accessibilityRole="tab"
              accessibilityState={{ selected: nombre === seccion }}
              onPress={() => setSeccion(nombre)}
              style={[estilos.seccion, nombre === seccion && estilos.seccionActiva]}
            >
              <Texto
                variante="fuerte"
                color={nombre === seccion ? COLOR.marino : COLOR["gris-texto"]}
              >
                {nombre}
              </Texto>
            </Pressable>
          ))}
        </View>
        {seccion === "Día a día" ? <DiaADia /> : <Explorar />}
      </View>
    </Modal>
  );
}

function DiaADia() {
  const { catalogo, gestor } = useServicios();
  const { activas, capas } = useEstadoCapas();
  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      {catalogo.porCategoria().map(({ categoria, capas: deCategoria }) => (
        <View key={categoria} style={estilos.grupo}>
          <Texto variante="seccion">{categoria}</Texto>
          <View style={estilos.pastillas}>
            {deCategoria.map(({ clave, nombre, icono }) => (
              <Pastilla
                key={clave}
                texto={nombre}
                icono={icono}
                activa={activas.includes(clave)}
                cargando={activas.includes(clave) && capas[clave]?.fase === "cargando"}
                alPulsar={() => void gestor.alternar(clave)}
              />
            ))}
          </View>
          {deCategoria
            .filter((c) => c.opciones && activas.includes(c.clave))
            .map((c) => (
              <View key={c.clave} style={estilos.opciones}>
                <Texto variante="nota">{c.nombre}: qué precio se ve en el mapa</Texto>
                <View style={estilos.pastillas}>
                  {c.opciones!.map((o) => (
                    <Pastilla
                      key={o.clave}
                      texto={o.nombre}
                      activa={(capas[c.clave]?.opcion ?? c.opciones![0]!.clave) === o.clave}
                      alPulsar={() => void gestor.elegirOpcion(c.clave, o.clave)}
                    />
                  ))}
                </View>
              </View>
            ))}
        </View>
      ))}
    </ScrollView>
  );
}

function Explorar() {
  return (
    <View style={estilos.contenido}>
      <Texto>
        Las capas de Explorar llegarán a la app más adelante. Mientras tanto, las tienes en la web.
      </Texto>
      <BotonEnlace texto="Abrir en la web" icono="map" url="https://www.zaramapa.es" />
    </View>
  );
}

const estilos = StyleSheet.create({
  fuera: { flex: 1, backgroundColor: "rgba(29,35,61,0.35)" },
  panel: {
    maxHeight: "80%",
    backgroundColor: COLOR.crema,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 16,
  },
  cabecera: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  secciones: {
    flexDirection: "row",
    marginTop: 8,
    marginHorizontal: 16,
    borderBottomWidth: 2,
    borderBottomColor: COLOR.arena,
  },
  seccion: {
    flex: 1,
    minHeight: TOQUE,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  seccionActiva: { borderBottomColor: COLOR.naranja },
  contenido: { padding: 16, gap: 18 },
  grupo: { gap: 9 },
  opciones: { gap: 8, padding: 12, borderRadius: 14, backgroundColor: COLOR["fondo-atencion"] },
  pastillas: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
