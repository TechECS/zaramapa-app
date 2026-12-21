import { useMemo } from "react";
import { SvgXml } from "react-native-svg";
import { glifo, type NombreIcono } from "../../marca/glifos";

interface Props {
  nombre: NombreIcono;
  color: string;
  tamano?: number;
}

/** Icono de la marca. Es decorativo: el nombre accesible lo pone quien lo contiene. */
export function Icono({ nombre, color, tamano = 20 }: Props) {
  const xml = useMemo(
    () =>
      `<svg viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${glifo(nombre).replaceAll("currentColor", color)}</svg>`,
    [nombre, color],
  );
  return <SvgXml xml={xml} width={tamano} height={tamano} />;
}
