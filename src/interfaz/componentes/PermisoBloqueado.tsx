import { Linking, StyleSheet, View } from "react-native";
import { COLOR } from "../../marca/tema";
import { useEstadoNotificaciones } from "../servicios";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

/** Solo se ve si el teléfono impide que lleguen los avisos. */
export function PermisoBloqueado() {
  const { permitidas } = useEstadoNotificaciones();
  if (permitidas) return null;
  return (
    <View style={estilos.permiso}>
      <Texto>El teléfono tiene bloqueadas las notificaciones de ZaraMapa.</Texto>
      <Pastilla activa texto="Abrir ajustes" alPulsar={() => void Linking.openSettings()} />
    </View>
  );
}

const estilos = StyleSheet.create({
  permiso: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    alignItems: "flex-start",
    backgroundColor: COLOR["fondo-atencion"],
  },
});
