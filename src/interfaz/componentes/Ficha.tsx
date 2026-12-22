import { ActivityIndicator, Linking, ScrollView, StyleSheet, View } from "react-native";
import type { Capa, Elemento } from "../../dominio/capa";
import { COLOR, FONDO_TONO, LETRA } from "../../marca/tema";
import { useDetalle } from "../hooks/useDetalle";
import { partesMarcador } from "../mapa/marcadores";
import { BloqueFicha } from "./BloqueFicha";
import { BotonEnlace } from "./BotonEnlace";
import { BotonRedondo } from "./BotonRedondo";
import { Icono } from "./Icono";
import { Texto } from "./Texto";

const abrir = (url: string) => void Linking.openURL(url).catch(() => undefined);

interface Props {
  capa: Capa;
  elemento: Elemento;
  alCerrar: () => void;
}

export function Ficha({ capa, elemento, alCerrar }: Props) {
  const { bloques, cargando, error } = useDetalle(capa, elemento);
  const { icono, fondo, trazo } = partesMarcador(elemento.marcador);
  const destino = `${elemento.lat},${elemento.lng}`;
  return (
    <View style={estilos.ficha}>
      <View style={estilos.cabecera}>
        <View style={[estilos.icono, { backgroundColor: fondo }]}>
          <Icono nombre={icono} color={trazo} tamano={24} />
        </View>
        <View style={estilos.titulos}>
          <Texto variante="subtitulo" accessibilityRole="header">
            {elemento.titulo}
          </Texto>
          <Texto variante="nota">{elemento.subtitulo}</Texto>
        </View>
        <BotonRedondo
          estilo="principal"
          icono="pin"
          nombre="Abrir en Google Maps"
          alPulsar={() => abrir(`https://www.google.com/maps/search/?api=1&query=${destino}`)}
        />
        <BotonRedondo
          icono="arrow"
          nombre="Cómo llegar"
          alPulsar={() => abrir(`https://www.google.com/maps/dir/?api=1&destination=${destino}`)}
        />
        <BotonRedondo icono="close" nombre="Cerrar" alPulsar={alCerrar} />
      </View>
      <ScrollView contentContainerStyle={estilos.contenido}>
        {!!elemento.distintivos?.length && (
          <View style={estilos.distintivos}>
            {elemento.distintivos.map(({ texto, tono }) => (
              <View key={texto} style={[estilos.distintivo, { backgroundColor: FONDO_TONO[tono] }]}>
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
        {!!elemento.enlaces?.length && (
          <View style={estilos.enlaces}>
            {elemento.enlaces.map((enlace) => (
              <BotonEnlace key={enlace.url} {...enlace} />
            ))}
          </View>
        )}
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
    borderTopWidth: 4,
    borderTopColor: COLOR.naranja,
    elevation: 12,
    boxShadow: "0 -6px 24px rgba(29,35,61,0.3)",
  },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 8, padding: 14, paddingBottom: 12 },
  icono: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  titulos: { flex: 1 },
  contenido: { paddingHorizontal: 16, paddingBottom: 20, gap: 14 },
  distintivos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  distintivo: { borderRadius: 14, paddingHorizontal: 11, paddingVertical: 5 },
  textoDistintivo: { fontFamily: LETRA.media, fontSize: 13, lineHeight: 18 },
  enlaces: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
