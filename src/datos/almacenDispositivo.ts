import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Almacen } from "../aplicacion/puertos";

const PREFIJO = "zaramapa:";

export class AlmacenDispositivo implements Almacen {
  async leer<T>(clave: string): Promise<T | null> {
    const texto = await AsyncStorage.getItem(PREFIJO + clave);
    return texto ? (JSON.parse(texto) as T) : null;
  }

  async guardar<T>(clave: string, valor: T): Promise<void> {
    await AsyncStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  }
}
