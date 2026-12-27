import { StyleSheet, View } from "react-native";
import type { BloqueTexto, Trozo } from "../../dominio/infografia";
import { COLOR } from "../../marca/tema";
import { FiguraAmpliable } from "./FiguraAmpliable";
import { Texto } from "./Texto";
import { TextoRico } from "./TextoRico";

export function CuerpoPost({ bloques }: { bloques: readonly BloqueTexto[] }) {
  return bloques.map((bloque, i) => <Bloque key={i} bloque={bloque} />);
}

function Bloque({ bloque }: { bloque: BloqueTexto }) {
  switch (bloque.tipo) {
    case "titulo":
      return (
        <Texto
          variante={bloque.nivel === 2 ? "subtitulo" : "fuerte"}
          accessibilityRole="header"
          style={estilos.titulo}
        >
          <TextoRico trozos={bloque.trozos} />
        </Texto>
      );
    case "parrafo":
      return (
        <Texto style={estilos.lectura}>
          <TextoRico trozos={bloque.trozos} />
        </Texto>
      );
    case "cita":
      return (
        <View style={estilos.cita}>
          <Texto style={estilos.lectura}>
            <TextoRico trozos={bloque.trozos} />
          </Texto>
        </View>
      );
    case "lista":
      return <Lista puntos={bloque.puntos} referencias={bloque.referencias} />;
    case "figura":
      return <FiguraAmpliable figura={bloque.figura} />;
  }
}

function Lista({ puntos, referencias }: { puntos: Trozo[][]; referencias?: boolean }) {
  return (
    <View style={estilos.lista}>
      {puntos.map((trozos, i) => (
        <View key={i} style={estilos.punto}>
          <View style={[estilos.marca, referencias && estilos.marcaReferencia]} />
          <Texto
            variante={referencias ? "nota" : "cuerpo"}
            style={[!referencias && estilos.lectura, estilos.textoPunto]}
          >
            <TextoRico trozos={trozos} />
          </Texto>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 8 },
  lectura: { fontSize: 16, lineHeight: 25 },
  cita: {
    borderLeftWidth: 4,
    borderLeftColor: COLOR.amarillo,
    backgroundColor: COLOR.arena,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  lista: { gap: 10 },
  punto: { flexDirection: "row", gap: 10 },
  marca: { width: 7, height: 7, borderRadius: 4, marginTop: 9, backgroundColor: COLOR.naranja },
  textoPunto: { flex: 1 },
  marcaReferencia: { width: 5, height: 5, marginTop: 7 },
});
