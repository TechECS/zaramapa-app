import type { ClienteHttp } from "../aplicacion/puertos";

const TIEMPO_MAXIMO_MS = 20_000;

export class ClienteFetch implements ClienteHttp {
  constructor(private readonly tiempoMaximo = TIEMPO_MAXIMO_MS) {}

  async json<T>(url: string): Promise<T> {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), this.tiempoMaximo);
    try {
      const respuesta = await fetch(url, {
        signal: control.signal,
        headers: { Accept: "application/json, application/geo+json" },
      });
      if (!respuesta.ok) throw new Error(`el servidor respondió ${respuesta.status}`);
      const texto = await respuesta.text();
      if (!texto.trim()) throw new Error("el servidor respondió vacío");
      try {
        return JSON.parse(texto) as T;
      } catch {
        throw new Error("el servidor no devolvió datos válidos");
      }
    } catch (e) {
      if (control.signal.aborted) throw new Error("el servidor no respondió a tiempo");
      if (e instanceof TypeError) throw new Error("no hay conexión con el servidor");
      throw e;
    } finally {
      clearTimeout(reloj);
    }
  }
}
