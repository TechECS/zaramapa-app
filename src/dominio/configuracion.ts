/** Lo que se puede cambiar en las apps ya instaladas. Qué hace cada valor: docs/configuracion.md */
export interface Configuracion {
  capas: {
    /** Las que se encienden al abrir si no se ha elegido otra cosa. */
    alAbrir: readonly string[];
    apagadas: readonly string[];
  };
  secciones: { apagadas: readonly string[] };
  esperaSegundos: { general: number; porCapa: Readonly<Record<string, number>> };
  version: {
    /** Número de compilación desde el que no se avisa. Con 0 no se avisa nunca. */
    recomendada: number;
    descarga: string;
  };
}

/** Las demás no se pueden apagar: sin el mapa o sin «Más» la app se quedaría sin lo básico. */
export const SECCIONES_APAGABLES: readonly string[] = ["cerca", "infografias", "alertas"];

const ESPERA = { minima: 5, maxima: 120 };

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto => !!v && typeof v === "object" && !Array.isArray(v);
const esLista = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((c) => typeof c === "string");
const esEspera = (v: unknown): v is number =>
  typeof v === "number" && v >= ESPERA.minima && v <= ESPERA.maxima;
const sonEsperas = (v: unknown): v is Record<string, number> =>
  esObjeto(v) && Object.values(v).every(esEspera);
const esCompilacion = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const esDireccion = (v: unknown): v is string => typeof v === "string" && /^https:\/\/\S+$/.test(v);

/**
 * Comprueba una configuración recibida. Lo que falte sale de `base` y lo que esta versión no conozca se ignora, para
 * que un mismo archivo sirva a versiones distintas. Si un valor no es válido se rechaza entera, con el motivo.
 */
export function leerConfiguracion(json: unknown, base: Configuracion): Configuracion {
  if (!esObjeto(json)) throw new Error("La configuración no es un objeto");

  const apartado = (nombre: keyof Configuracion): Objeto => {
    const valor = json[nombre] ?? {};
    if (!esObjeto(valor)) throw new Error(`Configuración: «${nombre}» no es un objeto`);
    return valor;
  };
  const valor = <T>(
    nombre: keyof Configuracion,
    clave: string,
    esValido: (v: unknown) => v is T,
    inicial: T,
  ): T => {
    const recibido = apartado(nombre)[clave];
    if (recibido === undefined) return inicial;
    if (!esValido(recibido)) throw new Error(`Configuración: «${nombre}.${clave}» no es válido`);
    return recibido;
  };

  const { capas, secciones, esperaSegundos, version } = base;
  return {
    capas: {
      alAbrir: valor("capas", "alAbrir", esLista, [...capas.alAbrir]),
      apagadas: valor("capas", "apagadas", esLista, [...capas.apagadas]),
    },
    secciones: { apagadas: valor("secciones", "apagadas", esLista, [...secciones.apagadas]) },
    esperaSegundos: {
      general: valor("esperaSegundos", "general", esEspera, esperaSegundos.general),
      porCapa: valor("esperaSegundos", "porCapa", sonEsperas, esperaSegundos.porCapa),
    },
    version: {
      recomendada: valor("version", "recomendada", esCompilacion, version.recomendada),
      descarga: valor("version", "descarga", esDireccion, version.descarga),
    },
  };
}

export const estaEncendida = ({ secciones }: Configuracion, seccion: string): boolean =>
  !SECCIONES_APAGABLES.includes(seccion) || !secciones.apagadas.includes(seccion);

/** Cuánto se espera a que respondan los servicios de una capa, en ms. Sin capa, el tiempo general. */
export const esperaMs = ({ esperaSegundos }: Configuracion, capa = ""): number =>
  (esperaSegundos.porCapa[capa] ?? esperaSegundos.general) * 1000;
