import { useEffect } from "react";
import { BackHandler, ScrollView, StyleSheet, View } from "react-native";
import type { Infografia, MapaDePost, Post } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { BotonEnlace } from "../componentes/BotonEnlace";
import { CuerpoPost } from "../componentes/CuerpoPost";
import { FiguraAmpliable } from "../componentes/FiguraAmpliable";
import { Pastilla } from "../componentes/Pastilla";
import { Texto } from "../componentes/Texto";
import { VideosPost } from "../componentes/VideosPost";
import { fechaLarga } from "../fechas";
import { useServicios } from "../servicios";

interface Props {
  infografia: Infografia;
  post: Post;
  alVerMapa: (mapa: MapaDePost) => void;
  alVolver: () => void;
}

export function PantallaPost({ infografia, post, alVerMapa, alVolver }: Props) {
  const { titulo, resumen, fecha, url } = infografia;
  const { tema, firma, figura, cuerpo, mapa, videos, tiktok } = post;

  useEffect(() => {
    const oyente = BackHandler.addEventListener("hardwareBackPress", () => {
      alVolver();
      return true;
    });
    return () => oyente.remove();
  }, [alVolver]);

  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <View style={estilos.volver}>
        <Pastilla texto="Todas las infografías" activa={false} alPulsar={alVolver} />
      </View>
      <Texto variante="nota" color={COLOR["naranja-texto"]}>
        {[tema, fechaLarga(fecha)].filter(Boolean).join(" · ")}
      </Texto>
      <Texto variante="titulo">{titulo}</Texto>
      <Texto style={estilos.resumen}>{resumen}</Texto>
      {!!firma && <Texto variante="nota">{firma}</Texto>}
      {figura && <FiguraAmpliable figura={figura} />}
      {mapa && <BotonMapa mapa={mapa} alVer={alVerMapa} />}
      <VideosPost videos={videos} />
      <CuerpoPost bloques={cuerpo} />
      <View style={estilos.enlaces}>
        {tiktok && <BotonEnlace icono="image" texto="Vídeo en TikTok" url={tiktok} />}
        <BotonEnlace icono="arrow" texto="Abrir en la web" url={url} />
      </View>
    </ScrollView>
  );
}

/** Si la app no tiene ninguna de sus capas, el mapa se abre en la web. */
function BotonMapa({ mapa, alVer }: { mapa: MapaDePost; alVer: (mapa: MapaDePost) => void }) {
  const { catalogo } = useServicios();
  const texto = "Ver en el mapa";
  return mapa.capas.some((c) => catalogo.obtener(c)) ? (
    <BotonEnlace principal icono="map" texto={texto} alPulsar={() => alVer(mapa)} />
  ) : (
    <BotonEnlace principal icono="map" texto={texto} url={mapa.url} />
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, paddingBottom: 32, gap: 14 },
  volver: { flexDirection: "row" },
  resumen: { fontSize: 17, lineHeight: 25 },
  enlaces: { gap: 10, marginTop: 8 },
});
