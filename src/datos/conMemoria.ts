/** Guarda en memoria el último resultado durante `duracion` ms. No se guardan los fallos ni lo que `sirve` rechace. */
export function conMemoria<T>(
  pedir: () => Promise<T>,
  duracion: number,
  sirve: (valor: T) => boolean = () => true,
): () => Promise<T> {
  let ultimo: { valor: T; momento: number } | null = null;
  return async () => {
    if (ultimo && Date.now() - ultimo.momento < duracion) return ultimo.valor;
    const valor = await pedir();
    if (sirve(valor)) ultimo = { valor, momento: Date.now() };
    return valor;
  };
}
