import "./iconos.js";

interface IconosDeMarca {
  G: Record<string, string>;
}
const { G } = (globalThis as unknown as { ZMIcons: IconosDeMarca }).ZMIcons;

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
  | "info"
  | "layers"
  | "map"
  | "moto"
  | "parking"
  | "pharmacy"
  | "phone"
  | "pin"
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
