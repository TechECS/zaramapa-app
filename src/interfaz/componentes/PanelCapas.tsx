import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { COLOR, TOQUE } from "../../marca/tema";
import { BASES, type ClaveBase } from "../mapa/estilo";
import { useEstadoCapas, useServicios } from "../servicios";
import { BotonEnlace } from "./BotonEnlace";
import { IconoCapa } from "./IconoCapa";
import { PanelInferior } from "./PanelInferior";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

const SECCIONES = ["Día a día", "Explorar Zaragoza"] as const;

interface Props {
  visible: boolean;
  base: ClaveBase;
  alElegirBase: (base: ClaveBase) => void;
  alCerrar: () => void;
}

/** Mismo orden que en la web: mapa base, secciones, capas por familia y quitarlas todas. */
export function PanelCapas({ visible, base, alElegirBase, alCerrar }: Props) {
  const [seccion, setSeccion] = useState<(typeof SECCIONES)[number]>("Día a día");
  return (
    <PanelInferior titulo="Capas del mapa" visible={visible} alCerrar={alCerrar}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.grupo}>
          <Texto variante="seccion" color={COLOR["naranja-oscuro"]}>
            Mapa base
          </Texto>
          <View style={estilos.pastillas}>
            {(Object.keys(BASES) as ClaveBase[]).map((clave) => (
              <Pastilla
                key={clave}
                texto={BASES[clave].nombre}
                icono={BASES[clave].icono}
                activa={clave === base}
                alPulsar={() => alElegirBase(clave)}
              />
            ))}
          </View>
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
      </ScrollView>
    </PanelInferior>
  );
}

function DiaADia() {
  const { catalogo, gestor } = useServicios();
  const { activas, capas } = useEstadoCapas();
  return (
    <>
      {catalogo.porCategoria().map(({ categoria, capas: deCategoria }) => (
        <View key={categoria} style={estilos.grupo}>
          <Texto variante="seccion" color={COLOR["naranja-oscuro"]}>
            {categoria}
          </Texto>
          <View style={estilos.pastillas}>
            {deCategoria.map((capa) => {
              const activa = activas.includes(capa.clave);
              return (
                <Pastilla
                  key={capa.clave}
                  texto={capa.nombre}
                  icono={<IconoCapa capa={capa} />}
                  activa={activa}
                  cargando={activa && capas[capa.clave]?.fase === "cargando"}
                  alPulsar={() => void gestor.alternar(capa.clave)}
                />
              );
            })}
          </View>
        </View>
      ))}
      {activas.length > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => gestor.quitarTodas()}
          style={({ pressed }) => [estilos.quitar, pressed && estilos.pulsado]}
        >
          <Texto variante="fuerte">Quitar todas las capas</Texto>
        </Pressable>
      )}
    </>
  );
}

function Explorar() {
  return (
    <View style={estilos.grupo}>
      <Texto>
        Las capas de Explorar llegarán a la app más adelante. Mientras tanto, las tienes en la web.
      </Texto>
      <BotonEnlace texto="Abrir en la web" icono="map" url="https://www.zaramapa.es" />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenido: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, gap: 16 },
  secciones: { flexDirection: "row", borderBottomWidth: 2, borderBottomColor: COLOR.arena },
  seccion: {
    flex: 1,
    minHeight: TOQUE,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
    marginBottom: -2,
  },
  seccionActiva: { borderBottomColor: COLOR.naranja },
  grupo: { gap: 8 },
  pastillas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  quitar: {
    minHeight: TOQUE,
    borderRadius: TOQUE / 2,
    backgroundColor: COLOR.arena,
    alignItems: "center",
    justifyContent: "center",
  },
  pulsado: { opacity: 0.8 },
});
