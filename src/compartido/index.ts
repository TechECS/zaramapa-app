// Lógica compartida con la web: se importa tal cual y se le pone tipo. Cada archivo de `web/` deja su módulo en `window`,
// que en React Native es el objeto global.
import "./web/bizi.js";
import "./web/camaras.js";
import "./web/cercanias.js";
import "./web/farmacias.js";
import "./web/gasolineras.js";
import "./web/incidencias.js";
import "./web/transporte.js";
import type { FeatureCollection } from "geojson";

export interface EstacionServicio {
  s: Record<string, string>;
  la: number;
  lo: number;
}
interface Gasolineras {
  FUELS: readonly { k: string; n: string }[];
  eur(precio: number): string;
  normalizar(
    json: unknown,
    dentro: (la: number, lo: number) => boolean,
  ): { sinPrecios: object | null; estaciones: EstacionServicio[] };
  tramos(
    estaciones: EstacionServicio[],
    combustible: { k: string },
  ): { st: (EstacionServicio & { p: number })[]; t1: number; t2: number } | null;
  tramo(precio: number, t1: number, t2: number): "b" | "m" | "c";
}

interface EstacionBizi {
  id: string;
  nombre: string;
  lat: number;
  lon: number;
  bicis: number;
  anclajes: number;
  ok: boolean;
}
interface Bizi {
  INDICES: readonly string[];
  feeds(json: unknown): Record<string, string>;
  estaciones(info: unknown[], estado: unknown): EstacionBizi[];
  nivel(bicis: number, ok: boolean): "bien" | "pocas" | "vacia" | "fuera";
}

export interface Farmacia {
  id: string;
  nombre: string;
  tel: string;
  dir: string;
  turno: string;
  sector: string;
  lat: number;
  lon: number;
  h: { tipo: string; iv: [number, number][] } | null;
}
interface EstadoGuardia {
  st: "abierta" | "cerrada" | "dudo";
  hasta?: number;
  abre?: number;
  off: number;
}
interface Farmacias {
  hm(minutos: number): string;
  fechaApi(fecha: Date): string;
  normalizar(json: unknown, fecha: Date): Farmacia[];
  guardias(ayer: Farmacia[], hoy: Farmacia[], minuto: number): { f: Farmacia; e: EstadoGuardia }[];
}

export interface Salida {
  linea: string;
  destino: string;
  hora: number;
  plan?: number;
  retraso?: number;
}
interface Tren {
  id: string;
  line: string;
  trip: string;
  platform: string;
  stop: string;
  status: string | number;
  ts: number;
  la: number;
  lo: number;
}
interface Cercanias {
  ESTADO: Record<string, string>;
  parseVehiculos(json: unknown): Tren[];
  estaciones(json: unknown): Record<string, { name: string; lat: number; lon: number }>;
  agruparSalidas(salidas: Salida[], ahora: number): Salida[][];
  cuando(hora: number, ahora: number): string;
}

interface Transporte {
  tiempos(json: unknown): {
    filas: { linea: string; destino: string; tiempos: string[] }[];
    conTiempos: boolean;
  } | null;
  paradasTranvia(json: unknown): FeatureCollection["features"];
}

export interface Incidencia {
  id?: string;
  tipo?: string;
  titulo?: string;
  nombre?: string;
  via?: string;
  detalle?: string;
  fuente?: string;
  barrio?: string;
  inicio?: string;
  fin?: string;
  precision?: string;
  lat: number;
  lon: number;
  trazado?: [number, number][][];
}
interface Incidencias {
  visibles(json: unknown): Incidencia[];
  fuentesCaidas(json: unknown): string[];
  direccion(i: Incidencia): string;
  estado(i: Incidencia, hoy: string): "Programada" | "Finalizada" | "En curso";
  PRECISION: Record<string, string>;
}

interface Camaras {
  camaras(json: unknown): {
    lat: number;
    lon: number;
    road: string;
    km: string;
    dir: string;
    url: string;
  }[];
  sinCache(url: string, momento: number): string;
}

interface ModulosWeb {
  ZMGasolineras: Gasolineras;
  ZMBizi: Bizi;
  ZMFarmacias: Farmacias;
  ZMCercanias: Cercanias;
  ZMTransporte: Transporte;
  ZMIncidencias: Incidencias;
  ZMCamaras: Camaras;
}

export const {
  ZMGasolineras,
  ZMBizi,
  ZMFarmacias,
  ZMCercanias,
  ZMTransporte,
  ZMIncidencias,
  ZMCamaras,
} = globalThis as unknown as ModulosWeb;
