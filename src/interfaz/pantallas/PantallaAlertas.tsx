import { useRef, useState, type ComponentRef } from "react";
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from "react-native";
import type { NombreIcono } from "../../marca/glifos";
import { COLOR } from "../../marca/tema";
import { FormularioAlertas } from "../componentes/FormularioAlertas";
import { Icono } from "../componentes/Icono";
import { Texto } from "../componentes/Texto";

const VENTAJAS: { icono: NombreIcono; titulo: string; texto: string }[] = [
  { icono: "bell", titulo: "Aviso inmediato", texto: "En cuanto lo publica la fuente oficial." },
  {
    icono: "target",
    titulo: "Solo lo que importa",
    texto: "Tú eliges el tipo de evento y la zona.",
  },
  {
    icono: "phone",
    titulo: "En tu Telegram",
    texto: "Donde ya estás, en la redacción o en la calle.",
  },
  { icono: "check", titulo: "Fuentes oficiales", texto: "DGT y Ayuntamiento de Zaragoza." },
];

const PREGUNTAS = [
  {
    pregunta: "¿De dónde salen los avisos?",
    respuesta:
      "De las fuentes oficiales abiertas, como la DGT y el Ayuntamiento de Zaragoza. Pueden tener retraso o errores y no sustituyen a las comunicaciones oficiales: confirma siempre antes de publicar.",
  },
  {
    pregunta: "¿Son las notificaciones de esta app?",
    respuesta:
      "No. Llegarán por Telegram, mediante un bot que ya estamos probando. Las notificaciones de la app son gratis y se activan en «Más».",
  },
  {
    pregunta: "¿Cuándo empieza el servicio?",
    respuesta:
      "Aún no hay fecha cerrada y todavía no se puede contratar ni pagar. Apuntarte no te compromete a nada.",
  },
];

/** Alertas para periodistas: qué son y cómo apuntarse a la lista de espera. */
export function PantallaAlertas() {
  const marco = useRef<ComponentRef<typeof View>>(null);
  const [arriba, setArriba] = useState(0);

  return (
    // El teclado se mide desde el borde del teléfono: hay que descontar la cabecera de la app
    <View
      ref={marco}
      style={estilos.pantalla}
      onLayout={() => marco.current?.measureInWindow((_x, y) => setArriba(y))}
    >
      <KeyboardAvoidingView
        style={estilos.pantalla}
        behavior="padding"
        keyboardVerticalOffset={arriba}
      >
        <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
          <Texto variante="titulo">Alertas</Texto>
          <View style={estilos.grupo}>
            <Texto variante="seccion">Para periodistas y medios · Próximamente</Texto>
            <Texto variante="subtitulo">
              Entérate de cada corte, obra o accidente en cuanto se publica
            </Texto>
          </View>
          {VENTAJAS.map(({ icono, titulo, texto }) => (
            <View key={titulo} style={estilos.ventaja}>
              <Icono nombre={icono} color={COLOR["naranja-oscuro"]} tamano={24} />
              <View style={estilos.textos}>
                <Texto variante="fuerte">{titulo}</Texto>
                <Texto variante="nota">{texto}</Texto>
              </View>
            </View>
          ))}
          <FormularioAlertas />
          <Texto variante="seccion">Preguntas frecuentes</Texto>
          {PREGUNTAS.map(({ pregunta, respuesta }) => (
            <View key={pregunta} style={estilos.grupo}>
              <Texto variante="fuerte">{pregunta}</Texto>
              <Texto>{respuesta}</Texto>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1 },
  contenido: { padding: 16, gap: 18 },
  grupo: { gap: 6 },
  ventaja: { flexDirection: "row", alignItems: "center", gap: 12 },
  textos: { flex: 1, gap: 2 },
});
