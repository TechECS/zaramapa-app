/** Guarda en memoria el último resultado durante `duracion` ms. Los fallos no se guardan. */
export function conMemoria<T>(pedir: () => Promise<T>, duracion: number): () => Promise<T> {
  let ultimo: { valor: T; momento: number } | null = null;
  return async () => {
    if (ultimo && Date.now() - ultimo.momento < duracion) return ultimo.valor;
    const valor = await pedir();
    ultimo = { valor, momento: Date.now() };
    return valor;
  };
}
