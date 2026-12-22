import * as Location from "expo-location";
import type { ResultadoUbicacion, ServicioUbicacion } from "../aplicacion/puertos";

const RECIENTE_MS = 60_000;
const ESPERA_MS = 15_000;

/** La posición se usa solo dentro del teléfono: no se guarda ni se envía a ningún servidor. */
export class UbicacionDispositivo implements ServicioUbicacion {
  async actual(): Promise<ResultadoUbicacion> {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { estado: "sin-permiso" };
    try {
      const posicion =
        (await Location.getLastKnownPositionAsync({ maxAge: RECIENTE_MS })) ??
        (await conLimite(
          Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        ));
      const { latitude: lat, longitude: lng } = posicion.coords;
      return { estado: "ok", posicion: { lat, lng } };
    } catch {
      return { estado: "no-disponible" };
    }
  }
}

/** Bajo techo el teléfono puede no dar nunca la posición: mejor decirlo que dejar esperando. */
function conLimite<T>(promesa: Promise<T>): Promise<T> {
  let reloj: ReturnType<typeof setTimeout>;
  const limite = new Promise<never>((_, rechazar) => {
    reloj = setTimeout(() => rechazar(new Error("Sin posición a tiempo")), ESPERA_MS);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}
