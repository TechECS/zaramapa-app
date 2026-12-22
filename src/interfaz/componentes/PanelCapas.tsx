import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import type { Capa } from "../../dominio/capa";
import { COLOR, TOQUE } from "../../marca/tema";
import { BASES, type ClaveBase } from "../mapa/estilo";
import { useEstadoCapas, useServicios } from "../servicios";
import { IconoCapa } from "./IconoCapa";
import { PanelInferior } from "./PanelInferior";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

const EXPLORAR = "Explorar Zaragoza";
const SECCIONES = ["Día a día", EXPLORAR] as const;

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
        {seccion === EXPLORAR ? <Explorar /> : <DiaADia />}
        <QuitarTodas />
      </ScrollView>
    </PanelInferior>
  );
}

function DiaADia() {
  const { catalogo } = useServicios();
  return catalogo
    .porCategoria()
    .filter(({ categoria }) => categoria !== EXPLORAR)
    .map(({ categoria, capas }) => <Grupo key={categoria} nombre={categoria} capas={capas} />);
}

function Grupo({ nombre, capas: delGrupo }: { nombre: string; capas: readonly Capa[] }) {
  const { gestor } = useServicios();
  const { activas, capas } = useEstadoCapas();
  return (
    <View style={estilos.grupo}>
      <Texto variante="seccion" color={COLOR["naranja-oscuro"]}>
        {nombre}
      </Texto>
      <View style={estilos.pastillas}>
        {delGrupo.map((capa) => {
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
  );
}

function QuitarTodas() {
  const { gestor } = useServicios();
  if (!useEstadoCapas().activas.length) return null;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => gestor.quitarTodas()}
      style={({ pressed }) => [estilos.quitar, pressed && estilos.pulsado]}
    >
      <Texto variante="fuerte">Quitar todas las capas</Texto>
    </Pressable>
  );
}

function Explorar() {
  const { publicaciones } = useServicios();
  const [capas, setCapas] = useState<Capa[] | "cargando" | "error">("cargando");
  useEffect(() => {
    publicaciones.capas().then(setCapas, () => setCapas("error"));
  }, [publicaciones]);
  if (capas === "cargando")
    return <ActivityIndicator color={COLOR.naranja} accessibilityLabel="Cargando" />;
  if (capas === "error")
    return <Texto>No se pudieron cargar. Comprueba la conexión y vuelve a abrir este panel.</Texto>;
  if (!capas.length)
    return <Texto>Aún no hay ninguna. Las nuevas se publican junto a cada infografía.</Texto>;
  const grupos = [...new Set(capas.map((c) => c.grupo ?? ""))];
  return grupos.map((grupo) => (
    <Grupo key={grupo} nombre={grupo} capas={capas.filter((c) => (c.grupo ?? "") === grupo)} />
  ));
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
