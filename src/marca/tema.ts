/** Valores de la guía de marca. Un test comprueba que coinciden con `tokens.css`. */
export const COLOR = {
  naranja: "#E05A36",
  marino: "#1D233D",
  amarillo: "#F7C06D",
  crema: "#FCF7F2",
  cielo: "#8ECAE6",
  blanco: "#FFFFFF",
  "naranja-oscuro": "#C4421F",
  "gris-texto": "#5B6270",
  gris: "#8A90A0",
  arena: "#F3ECE3",
  linea: "#EADFD3",
  "fondo-bien": "#E4F2F9",
  "fondo-atencion": "#FDEBCB",
  "fondo-mal": "#FADAD0",
} as const;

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
