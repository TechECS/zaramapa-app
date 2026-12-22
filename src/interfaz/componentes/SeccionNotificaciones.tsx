import { Linking, Pressable, StyleSheet, Switch, View } from "react-native";
import { COLOR, TOQUE } from "../../marca/tema";
import { useEstadoNotificaciones, useServicios } from "../servicios";
import { Icono } from "./Icono";
import { Pastilla } from "./Pastilla";
import { Texto } from "./Texto";

/** Avisos a los que se puede apuntar quien usa la app. */
export function SeccionNotificaciones() {
  const { notificaciones } = useServicios();
  const { activos, permitidas } = useEstadoNotificaciones();
  if (!notificaciones.disponible) return null;

  return (
    <View style={estilos.grupo}>
      <Texto variante="seccion">Notificaciones</Texto>
      {notificaciones.temas.map(({ clave, nombre, descripcion, icono }) => {
        const activo = activos.includes(clave);
        return (
          <Pressable
            key={clave}
            accessibilityRole="switch"
            accessibilityState={{ checked: activo }}
            accessibilityLabel={nombre}
            accessibilityHint={descripcion}
            onPress={() => void notificaciones.alternar(clave)}
            style={({ pressed }) => [estilos.tema, pressed && estilos.pulsado]}
          >
            <Icono nombre={icono} color={COLOR.marino} tamano={22} />
            <View style={estilos.textos}>
              <Texto variante="fuerte">{nombre}</Texto>
              <Texto variante="nota">{descripcion}</Texto>
            </View>
            {/* Solo dibuja el estado: lo que se toca es la fila entera */}
            <View pointerEvents="none" importantForAccessibility="no-hide-descendants">
              <Switch
                value={activo}
                thumbColor={COLOR.blanco}
                trackColor={{ false: COLOR["gris-texto"], true: COLOR["naranja-oscuro"] }}
              />
            </View>
          </Pressable>
        );
      })}
      {!permitidas && (
        <View style={estilos.permiso}>
          <Texto>El teléfono tiene bloqueadas las notificaciones de ZaraMapa.</Texto>
          <Pastilla activa texto="Abrir ajustes" alPulsar={() => void Linking.openSettings()} />
        </View>
      )}
      <Texto variante="nota">
        Llegan a través de Firebase, un servicio de Google. No hace falta registrarse, y puedes
        desactivarlas cuando quieras.
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { gap: 10 },
  tema: {
    minHeight: TOQUE,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLOR.linea,
    backgroundColor: COLOR.blanco,
  },
  pulsado: { opacity: 0.8 },
  textos: { flex: 1, gap: 2 },
  permiso: {
    gap: 10,
    padding: 14,
    borderRadius: 16,
    alignItems: "flex-start",
    backgroundColor: COLOR["fondo-atencion"],
  },
});
