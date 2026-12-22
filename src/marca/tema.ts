import type { Tono } from "../dominio/capa";
import { COLOR } from "./colores.generado";

export { COLOR };

/** Colores de estado de la guía: fondo suave y borde. */
export const FONDO_TONO: Record<Tono, string> = {
  bien: COLOR["fondo-bien"],
  atencion: COLOR["fondo-atencion"],
  mal: COLOR["fondo-mal"],
  neutro: COLOR.arena,
};
export const BORDE_TONO: Record<Tono, string> = {
  bien: COLOR.cielo,
  atencion: COLOR.amarillo,
  mal: COLOR["naranja-oscuro"],
  neutro: COLOR.gris,
};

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
