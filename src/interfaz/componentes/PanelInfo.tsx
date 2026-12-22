import { ScrollView, StyleSheet, View } from "react-native";
import type { EstadoCapa } from "../../aplicacion/gestorCapas";
import type { Capa, ColorHex, Elemento, EntradaLeyenda } from "../../dominio/capa";
import { COLOR, LETRA } from "../../marca/tema";
import { useEstadoCapas, useServicios } from "../servicios";
import { BotonRedondo } from "./BotonRedondo";
import { IconoCapa } from "./IconoCapa";
import { PanelInferior } from "./PanelInferior";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

const LEYENDA_GRUPOS: EntradaLeyenda[] = [
  { color: "cielo", texto: "Grupo de menos de 10" },
  { color: "amarillo", texto: "De 10 a 99" },
  { color: "naranja", texto: "100 o más" },
];

const esHex = (color: string): color is ColorHex => color.startsWith("#");

interface Props {
  visible: boolean;
  alVer: (capa: Capa, elemento: Elemento) => void;
  alCerrar: () => void;
}

/** De cada capa encendida: qué significan sus colores, lo más destacado y de dónde salen los datos. */
export function PanelInfo({ visible, alVer, alCerrar }: Props) {
  const { catalogo, gestor } = useServicios();
  const { activas, capas } = useEstadoCapas();
  const encendidas = catalogo.todas().filter((c) => activas.includes(c.clave));
  return (
    <PanelInferior titulo="Leyenda e información" visible={visible} alCerrar={alCerrar}>
      <ScrollView contentContainerStyle={estilos.contenido}>
        {!encendidas.length && (
          <Texto variante="nota">Activa una capa para ver aquí su leyenda y su información.</Texto>
        )}
        {encendidas.map((capa) => (
          <InfoCapa
            key={capa.clave}
            capa={capa}
            estado={capas[capa.clave]}
            alVer={(e) => alVer(capa, e)}
            alQuitar={() => void gestor.alternar(capa.clave)}
          />
        ))}
      </ScrollView>
    </PanelInferior>
  );
}

interface PropsCapa {
  capa: Capa;
  estado?: EstadoCapa;
  alVer: (elemento: Elemento) => void;
  alQuitar: () => void;
}

function InfoCapa({ capa, estado, alVer, alQuitar }: PropsCapa) {
  const { destacado, elementos = [], leyenda = [] } = estado ?? {};
  const elemento = destacado && elementos.find((e) => e.id === destacado.id);
  const entradas = capa.agrupar === true ? [...leyenda, ...LEYENDA_GRUPOS] : leyenda;
  return (
    <View style={estilos.capa}>
      <View style={estilos.cabecera}>
        <IconoCapa capa={capa} lado={30} />
        <Texto variante="subtitulo" style={estilos.nombre}>
          {capa.nombre}
        </Texto>
        <Pastilla texto="Quitar" activa={false} alPulsar={alQuitar} />
      </View>
      {!!capa.descripcion && <Texto variante="nota">{capa.descripcion}</Texto>}
      {entradas.length > 0 && (
        <View style={estilos.leyenda}>
          {entradas.map(({ color, texto }) => (
            <View key={texto} style={estilos.entrada}>
              <View
                style={[estilos.punto, { backgroundColor: esHex(color) ? color : COLOR[color] }]}
              />
              <Texto variante="nota" color={COLOR.marino}>
                {texto}
              </Texto>
            </View>
          ))}
        </View>
      )}
      {elemento && (
        <View style={estilos.destacado}>
          <View style={estilos.nombre}>
            <Texto variante="seccion" color={COLOR["naranja-oscuro"]}>
              {destacado.titulo}
            </Texto>
            <Texto style={estilos.dato}>
              {elemento.titulo} · {destacado.dato}
            </Texto>
            <Texto variante="nota">{elemento.subtitulo}</Texto>
          </View>
          <BotonRedondo
            estilo="principal"
            icono="pin"
            nombre={`Ver en el mapa: ${destacado.titulo.toLowerCase()}`}
            alPulsar={() => alVer(elemento)}
          />
        </View>
      )}
      <Texto variante="nota">Fuente: {capa.fuente}</Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenido: { paddingHorizontal: 16, paddingVertical: 12, gap: 16 },
  capa: { gap: 10, borderTopWidth: 1, borderTopColor: COLOR.linea, paddingTop: 12 },
  cabecera: { flexDirection: "row", alignItems: "center", gap: 10 },
  nombre: { flex: 1 },
  leyenda: { flexDirection: "row", flexWrap: "wrap", columnGap: 14, rowGap: 4 },
  entrada: { flexDirection: "row", alignItems: "center", gap: 6 },
  punto: { width: 11, height: 11, borderRadius: 6 },
  destacado: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLOR.arena,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLOR.naranja,
    padding: 12,
  },
  dato: { fontFamily: LETRA.titulo2, fontSize: 17, lineHeight: 23 },
});
