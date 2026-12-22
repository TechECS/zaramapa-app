import { ScrollView, StyleSheet, View } from "react-native";
import { BotonEnlace } from "../componentes/BotonEnlace";
import { SeccionNotificaciones } from "../componentes/SeccionNotificaciones";
import { Texto } from "../componentes/Texto";
import { compilacion, esPruebas, version } from "../entorno";
import { useServicios, useVersionNueva } from "../servicios";

export function PantallaMas() {
  const { catalogo } = useServicios();
  const descarga = useVersionNueva();
  return (
    <ScrollView contentContainerStyle={estilos.contenido}>
      <Texto variante="titulo">Más</Texto>
      {descarga && (
        <BotonEnlace principal texto="Descargar la versión nueva" icono="arrow" url={descarga} />
      )}
      <SeccionNotificaciones />
      <View style={estilos.enlaces}>
        <BotonEnlace texto="ZaraMapa en la web" icono="map" url="https://www.zaramapa.es" />
        <BotonEnlace
          texto="Obras e incidencias"
          icono="barrier"
          url="https://obraseincidenciaszaragoza.es"
        />
        <BotonEnlace
          texto="Código de la app"
          icono="book"
          url="https://github.com/TechECS/zaramapa-app"
        />
      </View>
      <View style={estilos.grupo}>
        <Texto variante="seccion">Tu ubicación</Texto>
        <Texto>
          Solo se usa dentro del teléfono, para centrar el mapa y ordenar lo que tienes cerca. No se
          guarda ni se envía.
        </Texto>
      </View>
      <View style={estilos.grupo}>
        <Texto variante="seccion">De dónde salen los datos</Texto>
        <Texto variante="nota">Mapa base: Instituto Geográfico Nacional (CC BY 4.0 ign.es)</Texto>
        {catalogo.todas().map(({ clave, nombre, fuente }) => (
          <Texto key={clave} variante="nota">
            {nombre}: {fuente}
          </Texto>
        ))}
      </View>
      <Texto variante="nota">
        Versión {version}
        {esPruebas ? " de pruebas" : ""}, compilación {compilacion}
      </Texto>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  contenido: { padding: 16, gap: 22 },
  enlaces: { gap: 10, alignItems: "stretch" },
  grupo: { gap: 6 },
});
