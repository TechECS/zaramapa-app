import type { Elemento } from "../dominio/capa";
import { distancia, type Coordenada } from "../dominio/geografia";

export const RADIOS = [300, 500, 1000] as const;
const MAXIMO_POR_CAPA = 3;

export interface Cercano {
  clave: string;
  elemento: Elemento;
  metros: number;
}

/** Lo más próximo de cada capa dentro del radio, ordenado por distancia. */
export function cercaDe(
  posicion: Coordenada,
  porCapa: Readonly<Record<string, readonly Elemento[]>>,
  radio: number,
): Cercano[] {
  return Object.entries(porCapa)
    .flatMap(([clave, elementos]) =>
      elementos
        .map((elemento) => ({ clave, elemento, metros: distancia(posicion, elemento) }))
        .filter((c) => c.metros <= radio)
        .sort((a, b) => a.metros - b.metros)
        .slice(0, MAXIMO_POR_CAPA),
    )
    .sort((a, b) => a.metros - b.metros);
}
