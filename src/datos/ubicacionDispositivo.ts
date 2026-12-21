import * as Location from "expo-location";
import type { ResultadoUbicacion, ServicioUbicacion } from "../aplicacion/puertos";

const RECIENTE_MS = 60_000;

/** La posición se usa solo dentro del teléfono: no se guarda ni se envía a ningún servidor. */
export class UbicacionDispositivo implements ServicioUbicacion {
  async actual(): Promise<ResultadoUbicacion> {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return { estado: "sin-permiso" };
    try {
      const posicion =
        (await Location.getLastKnownPositionAsync({ maxAge: RECIENTE_MS })) ??
        (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
      const { latitude: lat, longitude: lng } = posicion.coords;
      return { estado: "ok", posicion: { lat, lng } };
    } catch {
      return { estado: "no-disponible" };
    }
  }
}
