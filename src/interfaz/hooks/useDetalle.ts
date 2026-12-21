import { useEffect, useState } from "react";
import type { Bloque, Capa, Elemento } from "../../dominio/capa";

const CADA_MS = 30_000;

export interface Detalle {
  bloques: Bloque[];
  cargando: boolean;
  error?: string;
}

/** Datos en vivo de un elemento, renovados mientras la ficha siga abierta. */
export function useDetalle(capa: Capa, elemento: Elemento): Detalle {
  const [detalle, setDetalle] = useState<Detalle>({ bloques: [], cargando: !!capa.detalle });

  useEffect(() => {
    if (!capa.detalle) return;
    let vigente = true;
    const pedir = async () => {
      try {
        const bloques = await capa.detalle!(elemento);
        if (vigente) setDetalle({ bloques, cargando: false });
      } catch (e) {
        const error = e instanceof Error ? e.message : String(e);
        if (vigente) setDetalle((d) => ({ bloques: d.bloques, cargando: false, error }));
      }
    };
    void pedir();
    const reloj = setInterval(pedir, CADA_MS);
    return () => {
      vigente = false;
      clearInterval(reloj);
    };
    // Solo importa qué elemento es: sus datos se renuevan a menudo y no deben reiniciar el reloj
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [capa, elemento.id]);

  return detalle;
}
