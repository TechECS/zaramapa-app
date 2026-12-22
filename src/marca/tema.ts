export { COLOR } from "./colores.generado";

/** Panel de llegadas: única excepción de color que admite la guía. */
export const LED = {
  fondo: "#0A0C0B",
  texto: "#C9E44B",
  ahora: "#FF5A4A",
  linea: "#FFB84D",
} as const;

export const LETRA = {
  titulo: "Bricolage-ExtraBold",
  titulo2: "Bricolage-Bold",
  texto: "Inter-Regular",
  media: "Inter-SemiBold",
  negrita: "Inter-Bold",
} as const;

export const FUENTES = {
  [LETRA.titulo]: require("./fuentes/BricolageGrotesque_48pt-ExtraBold.ttf"),
  [LETRA.titulo2]: require("./fuentes/BricolageGrotesque_48pt-Bold.ttf"),
  [LETRA.texto]: require("./fuentes/Inter_24pt-Regular.ttf"),
  [LETRA.media]: require("./fuentes/Inter_24pt-SemiBold.ttf"),
  [LETRA.negrita]: require("./fuentes/Inter_24pt-Bold.ttf"),
};

/** Tamaño mínimo de todo lo que se toca. */
export const TOQUE = 44;
