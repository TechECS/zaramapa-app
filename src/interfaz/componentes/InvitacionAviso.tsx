import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { COLOR } from "../../marca/tema";
import { useEstadoNotificaciones, useServicios } from "../servicios";
import { Icono } from "./Icono";
import { Pastilla } from "./Pastilla";
import { PermisoBloqueado } from "./PermisoBloqueado";
import { Texto } from "./Texto";

interface Props {
  tema: string;
  titulo: string;
  texto: string;
  /** Se ve también con el aviso ya activado. */
  siempre?: boolean;
}

/**
 * Propone activar un aviso donde está su contenido. Quien ya lo tenía activado no la ve; si se activa aquí, se
 * queda para confirmarlo.
 */
export function InvitacionAviso({ tema, titulo, texto, siempre }: Props) {
  const { notificaciones } = useServicios();
  const { activos } = useEstadoNotificaciones();
  const activo = activos.includes(tema);
  const [yaActivo] = useState(activo);
  if (!notificaciones.disponible || (yaActivo && !siempre)) return null;

  return (
    <View style={estilos.grupo}>
      <View style={estilos.tarjeta}>
        <View style={estilos.fila}>
          <Icono nombre="bell" color={COLOR.marino} tamano={24} />
          <View style={estilos.textos}>
            <Texto variante="fuerte">{titulo}</Texto>
            <Texto variante="nota">{texto}</Texto>
          </View>
        </View>
        <Pastilla
          activa={!activo}
          icono={activo ? "check" : undefined}
          texto={activo ? "Aviso activado" : "Avisarme"}
          alPulsar={() => void notificaciones.alternar(tema)}
        />
      </View>
      <PermisoBloqueado />
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 10 },
  tarjeta: {
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLOR.linea,
    backgroundColor: COLOR.blanco,
    alignItems: "flex-start",
  },
  fila: { flexDirection: "row", alignItems: "center", gap: 12 },
  textos: { flex: 1, gap: 2 },
});
