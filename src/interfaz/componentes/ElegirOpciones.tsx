import { StyleSheet, View } from "react-native";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

interface Props<C extends string> {
  titulo: string;
  opciones: readonly { clave: C; nombre: string }[];
  elegidas: readonly C[];
  alPulsar: (clave: C) => void;
}

/** Pregunta con sus respuestas. Quien la usa decide si se puede marcar una o varias. */
export function ElegirOpciones<C extends string>(props: Props<C>) {
  const { titulo, opciones, elegidas, alPulsar } = props;
  return (
    <View style={estilos.grupo}>
      <Texto variante="fuerte">{titulo}</Texto>
      <View style={estilos.opciones}>
        {opciones.map(({ clave, nombre }) => {
          const activa = elegidas.includes(clave);
          return (
            <Pastilla
              key={clave}
              texto={nombre}
              activa={activa}
              icono={activa ? "check" : undefined}
              alPulsar={() => alPulsar(clave)}
            />
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 8 },
  opciones: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
