import { useMemo } from "react";
import { Linking, Modal, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import type { Video } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { web } from "../entorno";
import { BotonRedondo } from "./BotonRedondo";
import { destinoEnVideo, paginaVideo } from "./paginaVideo";

interface Props {
  video: Video;
  alCerrar: () => void;
}

/** Vídeo a pantalla completa, con el reproductor de YouTube. Al cerrarlo se detiene. */
export function VisorVideo({ video, alCerrar }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  // YouTube solo reproduce si sabe qué web incrusta el vídeo: por eso la página lleva su dirección
  const pagina = useMemo(() => ({ html: paginaVideo(video), baseUrl: `${web}/` }), [video]);
  return (
    <Modal visible animationType="fade" onRequestClose={alCerrar}>
      <View style={[estilos.fondo, { paddingTop: top, paddingBottom: bottom }]}>
        {/* Encima del vídeo, para no tapar los controles del reproductor */}
        <View style={estilos.barra}>
          <BotonRedondo icono="close" nombre="Cerrar el vídeo" alPulsar={alCerrar} />
        </View>
        <WebView
          source={pagina}
          style={estilos.pagina}
          overScrollMode="never"
          mediaPlaybackRequiresUserAction={false}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          setSupportMultipleWindows={false}
          onShouldStartLoadWithRequest={({ url }) => {
            const destino = destinoEnVideo(url, web);
            if (destino === "fuera") void Linking.openURL(url).catch(() => undefined);
            return destino === "dentro";
          }}
        />
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: COLOR.marino },
  barra: { alignItems: "flex-end", padding: 12 },
  pagina: { flex: 1, backgroundColor: COLOR.marino },
});
