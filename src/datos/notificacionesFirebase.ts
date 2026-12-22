import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { ServicioNotificaciones } from "../aplicacion/puertos";
import type { Tema } from "../dominio/notificacion";

const { entorno, notificaciones } = Constants.expoConfig?.extra ?? {};

/** Cada app tiene sus temas: un aviso de pruebas no llega a la definitiva. */
const temaFirebase = ({ clave }: Tema) => `${entorno}-${clave}`;

function enlaceDe(respuesta: Notifications.NotificationResponse, web: string): string | null {
  const enlace = respuesta.notification.request.content.data?.enlace;
  return typeof enlace === "string" && enlace.startsWith(`${web}/`) ? enlace : null;
}

/**
 * Avisos por temas con Firebase Cloud Messaging. El teléfono se apunta a un tema y no se guarda ninguna
 * lista de usuarios. Los temas solo existen en Android: en iOS haría falta otra implementación.
 */
export class NotificacionesFirebase implements ServicioNotificaciones {
  readonly disponible = Platform.OS === "android" && notificaciones === true;

  constructor(private readonly web: string) {
    if (!this.disponible) return;
    // Sin esto, un aviso que llega con la app abierta no se vería
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }

  async permitidas(): Promise<boolean> {
    return (await Notifications.getPermissionsAsync()).granted;
  }

  async pedirPermiso(tema: Tema): Promise<boolean> {
    await this.crearCanal(tema); // Android no pregunta hasta que hay un canal
    return (await Notifications.requestPermissionsAsync()).granted;
  }

  async apuntar(tema: Tema): Promise<void> {
    await this.crearCanal(tema);
    await Notifications.subscribeToTopicAsync(temaFirebase(tema));
  }

  async borrar(tema: Tema): Promise<void> {
    await Notifications.unsubscribeFromTopicAsync(temaFirebase(tema));
  }

  alTocar(oyente: (enlace: string) => void): () => void {
    let atendida: string | null = null;
    const atender = (respuesta: Notifications.NotificationResponse | null) => {
      const id = respuesta?.notification.request.identifier;
      // La que abre la app puede llegar por los dos caminos
      if (!respuesta || !id || id === atendida) return;
      atendida = id;
      Notifications.clearLastNotificationResponse();
      const enlace = enlaceDe(respuesta, this.web);
      if (enlace) oyente(enlace);
    };
    const escucha = Notifications.addNotificationResponseReceivedListener(atender);
    atender(Notifications.getLastNotificationResponse());
    return () => escucha.remove();
  }

  /** Cada tema es un canal: también se puede silenciar por separado en los ajustes de Android. */
  private async crearCanal({ clave, nombre, descripcion }: Tema): Promise<void> {
    await Notifications.setNotificationChannelAsync(clave, {
      name: nombre,
      description: descripcion,
      // eslint-disable-next-line import/namespace -- existe, pero la regla no sigue los tipos del paquete
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
