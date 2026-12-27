import "./iconos.js";

interface IconosDeMarca {
  fgDe(fondo: string): string;
  G: Record<string, string>;
}
const { G, fgDe } = (globalThis as unknown as { ZMIcons: IconosDeMarca }).ZMIcons;

export type NombreIcono =
  | "arrow"
  | "barrier"
  | "bell"
  | "bike"
  | "bikepark"
  | "book"
  | "bus"
  | "camera"
  | "card"
  | "chart"
  | "check"
  | "close"
  | "compass"
  | "fuel"
  | "image"
  | "info"
  | "layers"
  | "map"
  | "moto"
  | "parking"
  | "pharmacy"
  | "phone"
  | "pin"
  | "play"
  | "plug"
  | "station"
  | "stop"
  | "target"
  | "taxi"
  | "train"
  | "tram"
  | "truck"
  | "warn";

export const glifo = (nombre: NombreIcono): string => G[nombre] ?? "";

/** Color del trazo que se lee bien sobre un fondo de la marca. */
export const trazoSobre = (fondo: string): string => fgDe(fondo);
