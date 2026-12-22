import type { Almacen, ClienteHttp, ServicioNotificaciones } from "../src/aplicacion/puertos";
import type { Capa, Elemento } from "../src/dominio/capa";
import type { Configuracion } from "../src/dominio/configuracion";
import type { Tema } from "../src/dominio/notificacion";

/** Responde lo que corresponda a la primera clave que aparezca en la dirección. */
export function httpFalso(
  respuestas: Record<string, unknown>,
): ClienteHttp & { pedidas: string[] } {
  const pedidas: string[] = [];
  return {
    pedidas,
    async json<T>(url: string): Promise<T> {
      pedidas.push(url);
      const clave = Object.keys(respuestas).find((c) => url.includes(c));
      const respuesta =
        clave === undefined ? new Error("el servidor respondió 404") : respuestas[clave];
      if (respuesta instanceof Error) throw respuesta;
      return respuesta as T;
    },
  };
}

export class AlmacenMemoria implements Almacen {
  readonly datos = new Map<string, unknown>();
  async leer<T>(clave: string): Promise<T | null> {
    return (this.datos.get(clave) as T) ?? null;
  }
  async guardar<T>(clave: string, valor: T): Promise<void> {
    this.datos.set(clave, valor);
  }
}

export const elemento = (id: string, lat = 41.65, lng = -0.88): Elemento => ({
  id,
  lat,
  lng,
  marcador: "bus-marino",
  titulo: id,
  subtitulo: "",
});

export const capaFalsa = (clave: string, cambios: Partial<Capa> = {}): Capa => ({
  clave,
  nombre: clave,
  icono: "bus",
  categoria: "Transporte",
  fuente: "Prueba",
  cargar: async () => ({ elementos: [elemento(`${clave}-1`)] }),
  ...cambios,
});

export const punto = (properties: object, coordinates = [-0.88, 41.65]) => ({
  type: "Feature",
  geometry: { type: "Point", coordinates },
  properties,
});
export const coleccion = (...features: object[]) => ({ type: "FeatureCollection", features });

export const CONFIGURACION: Configuracion = {
  capas: { alAbrir: ["a"], apagadas: [] },
  secciones: { apagadas: [] },
  esperaSegundos: { general: 20, porCapa: { a: 40 } },
  version: { recomendada: 0, descarga: "https://pruebas.example/app.apk" },
};

export const TEMA: Tema = {
  clave: "a",
  nombre: "Tema A",
  descripcion: "Prueba",
  icono: "chart",
  seccion: "infografias",
};

export class NotificacionesFalsas implements ServicioNotificaciones {
  permiso = true;
  readonly ordenes: string[] = [];
  constructor(readonly disponible = true) {}
  permitidas = async () => this.permiso;
  pedirPermiso = async () => this.permiso;
  apuntar = async ({ clave }: Tema) => void this.ordenes.push(`+${clave}`);
  borrar = async ({ clave }: Tema) => void this.ordenes.push(`-${clave}`);
  tocar: (tema: string) => void = () => undefined;
  alTocar = (oyente: (tema: string) => void) => {
    this.tocar = oyente;
    return () => undefined;
  };
}
