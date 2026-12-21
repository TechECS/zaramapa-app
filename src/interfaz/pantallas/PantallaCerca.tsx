import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { cercaDe, RADIOS } from "../../aplicacion/cerca";
import type { ResultadoUbicacion } from "../../aplicacion/puertos";
import { distanciaLegible } from "../../dominio/geografia";
import { COLOR } from "../../marca/tema";
import { Aviso } from "../componentes/Aviso";
import { Pastilla } from "../componentes/Pastilla";
import { Texto } from "../componentes/Texto";
import { imagenMarcador } from "../mapa/marcadores";
import { useEstadoCapas, useServicios } from "../servicios";
import type { Seleccion } from "./PantallaMapa";

export function PantallaCerca({ alElegir }: { alElegir: (seleccion: Seleccion) => void }) {
  const { catalogo, gestor, ubicacion } = useServicios();
  const { capas } = useEstadoCapas();
  const [radio, setRadio] = useState<number>(500);
  const [resultado, setResultado] = useState<ResultadoUbicacion | null>(null);

  const deCerca = useMemo(() => catalogo.todas().filter((c) => c.enCerca), [catalogo]);

  const situar = useCallback(() => {
    void ubicacion.actual().then(setResultado);
    for (const { clave } of deCerca) void gestor.asegurar(clave);
  }, [ubicacion, gestor, deCerca]);
  useEffect(situar, [situar]);

  const cercanos = useMemo(() => {
    if (resultado?.estado !== "ok") return [];
    const porCapa = Object.fromEntries(
      deCerca.map(({ clave }) => [clave, capas[clave]?.elementos ?? []]),
    );
    return cercaDe(resultado.posicion, porCapa, radio);
  }, [resultado, deCerca, capas, radio]);

  const pendientes = deCerca.some(({ clave }) => (capas[clave]?.fase ?? "cargando") === "cargando");
  const fallidas = deCerca.filter(({ clave }) => capas[clave]?.fase === "error");

  if (resultado && resultado.estado !== "ok")
    return (
      <Aviso
        icono="target"
        titulo="No sabemos dónde estás"
        texto={
          resultado.estado === "sin-permiso"
            ? "Para ver lo que tienes cerca, da permiso de ubicación. Tu posición no sale del teléfono."
            : "Comprueba que la ubicación del teléfono está encendida."
        }
        accion={{ texto: "Probar otra vez", alPulsar: situar }}
      />
    );

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Texto variante="titulo">Cerca de ti</Texto>
      <View style={estilos.radios}>
        {RADIOS.map((r) => (
          <Pastilla
            key={r}
            texto={distanciaLegible(r).replace(",0", "")}
            activa={r === radio}
            alPulsar={() => setRadio(r)}
          />
        ))}
      </View>
      {cercanos.map(({ clave, elemento, metros }) => (
        <Pressable
          key={`${clave}-${elemento.id}`}
          accessibilityRole="button"
          accessibilityHint="Se abre en el mapa"
          onPress={() => alElegir({ clave, elemento })}
          style={({ pressed }) => [estilos.fila, pressed && estilos.pulsada]}
        >
          <Image source={imagenMarcador(elemento.marcador)} style={estilos.marcador} />
          <View style={estilos.textos}>
            <Texto variante="fuerte" numberOfLines={1}>
              {elemento.titulo}
            </Texto>
            <Texto variante="nota" numberOfLines={1}>
              {elemento.subtitulo}
            </Texto>
          </View>
          <Texto variante="fuerte">{distanciaLegible(metros)}</Texto>
        </Pressable>
      ))}
      {(!resultado || pendientes) && (
        <ActivityIndicator color={COLOR.naranja} accessibilityLabel="Cargando" />
      )}
      {resultado && !pendientes && !cercanos.length && (
        <Aviso
          icono="target"
          titulo="Nada a esta distancia"
          texto="Prueba con un radio mayor. ZaraMapa cubre Zaragoza y sus alrededores."
        />
      )}
      {!!fallidas.length && (
        <Texto variante="nota">
          Sin datos ahora de: {fallidas.map((c) => c.nombre).join(", ")}.
        </Texto>
      )}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, gap: 4 },
  radios: { flexDirection: "row", gap: 8, marginTop: 8, marginBottom: 10 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 64,
    borderTopWidth: 1,
    borderTopColor: COLOR.linea,
  },
  pulsada: { backgroundColor: COLOR.arena },
  marcador: { width: 40, height: 40 },
  textos: { flex: 1 },
});
