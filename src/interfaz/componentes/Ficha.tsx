import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from "react-native";
import type { Capa, Elemento, Tono } from "../../dominio/capa";
import { COLOR, LETRA } from "../../marca/tema";
import { useDetalle } from "../hooks/useDetalle";
import { imagenMarcador } from "../mapa/marcadores";
import { BloqueFicha } from "./BloqueFicha";
import { BotonEnlace } from "./BotonEnlace";
import { BotonRedondo } from "./BotonRedondo";
import { Texto } from "./Texto";

const FONDO: Record<Tono, string> = {
  bien: COLOR["fondo-bien"],
  atencion: COLOR["fondo-atencion"],
  mal: COLOR["fondo-mal"],
  neutro: COLOR.arena,
};

interface Props {
  capa: Capa;
  elemento: Elemento;
  alCerrar: () => void;
}

export function Ficha({ capa, elemento, alCerrar }: Props) {
  const { bloques, cargando, error } = useDetalle(capa, elemento);
  const destino = `${elemento.lat},${elemento.lng}`;
  return (
    <View style={estilos.ficha}>
      <View style={estilos.cabecera}>
        <Image source={imagenMarcador(elemento.marcador)} style={estilos.marcador} />
        <View style={estilos.titulos}>
          <Texto variante="subtitulo" accessibilityRole="header">
            {elemento.titulo}
          </Texto>
          <Texto variante="nota">{elemento.subtitulo}</Texto>
        </View>
        <BotonRedondo icono="close" nombre="Cerrar" alPulsar={alCerrar} />
      </View>
      <ScrollView contentContainerStyle={estilos.contenido}>
        {!!elemento.distintivos?.length && (
          <View style={estilos.distintivos}>
            {elemento.distintivos.map(({ texto, tono }) => (
              <View key={texto} style={[estilos.distintivo, { backgroundColor: FONDO[tono] }]}>
                <Texto style={estilos.textoDistintivo}>{texto}</Texto>
              </View>
            ))}
          </View>
        )}
        {cargando && <ActivityIndicator color={COLOR.naranja} accessibilityLabel="Cargando" />}
        {[...bloques, ...(elemento.bloques ?? [])].map((bloque, i) => (
          <BloqueFicha key={`${bloque.tipo}-${i}`} bloque={bloque} />
        ))}
        {error && <Texto variante="nota">No se pudieron leer los datos en directo: {error}.</Texto>}
        <View style={estilos.enlaces}>
          <BotonEnlace
            principal
            texto="Cómo llegar"
            icono="arrow"
            url={`https://www.google.com/maps/dir/?api=1&destination=${destino}`}
          />
          {elemento.enlaces?.map((enlace) => (
            <BotonEnlace key={enlace.url} {...enlace} />
          ))}
        </View>
        <Texto variante="nota">Fuente: {capa.fuente}</Texto>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  ficha: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "62%",
    backgroundColor: COLOR.crema,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    elevation: 12,
    boxShadow: "0 -6px 24px rgba(29,35,61,0.3)",
  },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16, paddingBottom: 12 },
  marcador: { width: 40, height: 40 },
  titulos: { flex: 1 },
  contenido: { paddingHorizontal: 16, paddingBottom: 20, gap: 14 },
  distintivos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  distintivo: { borderRadius: 14, paddingHorizontal: 11, paddingVertical: 5 },
  textoDistintivo: { fontFamily: LETRA.media, fontSize: 13, lineHeight: 18 },
  enlaces: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
