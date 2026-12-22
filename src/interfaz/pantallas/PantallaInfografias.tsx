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
import { InvitacionAviso } from "../componentes/InvitacionAviso";
import { Texto } from "../componentes/Texto";
import { web } from "../entorno";
import { fechaLarga } from "../fechas";
import { useServicios } from "../servicios";

const WEB_INFOGRAFIAS = `${web}/infografias/`;

type Estado = { fase: "cargando" } | { fase: "error" } | { fase: "lista"; lista: Infografia[] };

interface Props {
  alAbrir: (infografia: Infografia) => void;
}

export function PantallaInfografias({ alAbrir }: Props) {
  const { publicaciones } = useServicios();
  const [estado, setEstado] = useState<Estado>({ fase: "cargando" });

  const pedir = useCallback(() => {
    publicaciones
      .infografias()
      .then((lista) => setEstado({ fase: "lista", lista }))
      .catch(() => setEstado({ fase: "error" }));
  }, [publicaciones]);
  useEffect(pedir, [pedir]);
  const vacia = estado.fase === "lista" && !estado.lista.length;

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Texto variante="titulo">Infografías</Texto>
      {/* Mientras no hay ninguna, el aviso es lo más útil de la pantalla: se queda a la vista */}
      {estado.fase !== "cargando" && (
        <InvitacionAviso
          tema="infografias"
          siempre={vacia}
          titulo={vacia ? "Entérate de la primera infografía" : "Entérate de cada infografía"}
          texto={
            vacia
              ? "Te llegará una notificación cuando se publique, y después una cada mes."
              : "Recibe una notificación cada mes, cuando se publique la nueva."
          }
        />
      )}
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
      {vacia && (
        <Aviso
          icono="chart"
          titulo="Aún no hay infografías"
          texto="Cuando se publique la primera en ZaraMapa, aparecerá aquí."
          enlace={{ texto: "Ver la web", url: WEB_INFOGRAFIAS }}
        />
      )}
      {estado.fase === "lista" &&
        estado.lista.map((infografia) => (
          <Tarjeta key={infografia.id} infografia={infografia} alAbrir={alAbrir} />
        ))}
    </ScrollView>
  );
}

/** Sin el texto del post, la infografía se abre en la web. */
function Tarjeta({ infografia, alAbrir }: { infografia: Infografia } & Props) {
  const { titulo, resumen, fecha, imagen, url, post } = infografia;
  return (
    <Pressable
      accessibilityRole={post ? "button" : "link"}
      onPress={() =>
        post ? alAbrir(infografia) : void Linking.openURL(url).catch(() => undefined)
      }
      style={({ pressed }) => [estilos.tarjeta, pressed && estilos.pulsada]}
    >
      <Image source={{ uri: imagen }} style={estilos.imagen} />
      <View style={estilos.textos}>
        <Texto variante="nota" color={COLOR["naranja-texto"]}>
          {[post?.tema, fechaLarga(fecha)].filter(Boolean).join(" · ")}
        </Texto>
        <Texto variante="subtitulo">{titulo}</Texto>
        {!!resumen && <Texto variante="nota">{resumen}</Texto>}
      </View>
    </Pressable>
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
  pulsada: { opacity: 0.8 },
  imagen: { width: "100%", aspectRatio: 1200 / 630, backgroundColor: COLOR.arena },
  textos: { padding: 14, gap: 4 },
});
