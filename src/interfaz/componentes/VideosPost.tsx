import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { Video } from "../../dominio/infografia";
import { COLOR, LETRA } from "../../marca/tema";
import { web } from "../entorno";
import { Icono } from "./Icono";
import { Texto } from "./Texto";
import { TextoRico } from "./TextoRico";
import { VisorVideo } from "./VisorVideo";

const NOTA = [
  {
    texto: "Al pulsar un vídeo se carga el reproductor de YouTube, que puede usar cookies. Más en ",
  },
  { texto: "Privacidad", url: `${web}/privacidad/#videos` },
  { texto: "." },
];

/** Vídeos ya publicados de la infografía. Hasta que se pulsa uno, no se carga nada de YouTube. */
export function VideosPost({ videos }: { videos: readonly Video[] }) {
  const [abierto, setAbierto] = useState<Video | null>(null);
  if (!videos.length) return null;
  return (
    <View style={estilos.seccion}>
      <Texto variante="subtitulo" accessibilityRole="header">
        En vídeo
      </Texto>
      <View style={estilos.rejilla}>
        {videos.map((video) => (
          <Tarjeta key={video.id} titulo={video.titulo} alPulsar={() => setAbierto(video)} />
        ))}
      </View>
      <Texto variante="nota">
        <TextoRico trozos={NOTA} />
      </Texto>
      {abierto && <VisorVideo video={abierto} alCerrar={() => setAbierto(null)} />}
    </View>
  );
}

function Tarjeta({ titulo, alPulsar }: { titulo: string; alPulsar: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver el vídeo: ${titulo}`}
      onPress={alPulsar}
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.pulsada]}
    >
      <View style={estilos.reproducir}>
        <Icono nombre="play" color={COLOR.blanco} tamano={26} />
      </View>
      <Texto color={COLOR.blanco} style={estilos.titulo}>
        {titulo}
      </Texto>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  seccion: { gap: 12, marginTop: 8 },
  rejilla: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  tarjeta: {
    width: "48%",
    minHeight: 168,
    padding: 16,
    gap: 12,
    justifyContent: "space-between",
    borderRadius: 14,
    borderTopWidth: 6,
    borderTopColor: COLOR.naranja,
    backgroundColor: COLOR.marino,
  },
  pulsada: { opacity: 0.8 },
  reproducir: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLOR["naranja-oscuro"],
  },
  titulo: { fontFamily: LETRA.negrita, fontSize: 16 },
});
