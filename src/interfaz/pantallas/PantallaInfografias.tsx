import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type { Infografia } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { Aviso } from "../componentes/Aviso";
import { Texto } from "../componentes/Texto";
import { useServicios } from "../servicios";

const WEB_INFOGRAFIAS = "https://www.zaramapa.es/infografias/";

type Estado = { fase: "cargando" } | { fase: "error" } | { fase: "lista"; lista: Infografia[] };

export function PantallaInfografias() {
  const { contenido } = useServicios();
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });

  const pedir = useCallback(() => {
    contenido
      .infografias()
      .then((lista) => setEstado({ fase: "lista", lista }))
      .catch(() => setEstado({ fase: "error" }));
  }, [contenido]);
  useEffect(pedir, [pedir]);

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Texto variante="titulo">Infografías</Texto>
      {estado.fase === "cargando" && (
        <ActivityIndicator color={COLOR.naranja} accessibilityLabel="Cargando" />
      )}
      {estado.fase === "error" && (
        <Aviso
          icono="chart"
          titulo="No se pudieron cargar"
          texto="Comprueba la conexión y prueba otra vez."
          accion={{ texto: "Probar otra vez", alPulsar: pedir }}
        />
      )}
      {estado.fase === "lista" && !estado.lista.length && (
        <Aviso
          icono="chart"
          titulo="Aún no hay infografías"
          texto="Cuando se publique la primera en ZaraMapa, aparecerá aquí."
          enlace={{ texto: "Ver la web", url: WEB_INFOGRAFIAS }}
        />
      )}
      {estado.fase === "lista" &&
        estado.lista.map(({ id, titulo, resumen, imagen, url }) => (
          <Pressable
            key={id}
            accessibilityRole="link"
            onPress={() => void Linking.openURL(url)}
            style={estilos.tarjeta}
          >
            <Image source={{ uri: imagen }} style={estilos.imagen} accessibilityLabel={titulo} />
            <View style={estilos.textos}>
              <Texto variante="subtitulo">{titulo}</Texto>
              {!!resumen && <Texto variante="nota">{resumen}</Texto>}
            </View>
          </Pressable>
        ))}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, gap: 16 },
  tarjeta: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: COLOR.blanco,
    borderWidth: 1,
    borderColor: COLOR.linea,
  },
  imagen: { width: "100%", aspectRatio: 4 / 5, backgroundColor: COLOR.arena },
  textos: { padding: 14, gap: 4 },
});
