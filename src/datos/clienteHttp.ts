import type { ClienteHttp, EmisorHttp } from "../aplicacion/puertos";

const TIEMPO_MAXIMO_MS = 20_000;

export class ClienteFetch implements ClienteHttp, EmisorHttp {
  /** El tiempo máximo se consulta en cada petición, porque puede cambiar con la app abierta. */
  constructor(private readonly tiempoMaximo: () => number = () => TIEMPO_MAXIMO_MS) {}

  async json<T>(url: string): Promise<T> {
    return this.pedir(
      url,
      { headers: { Accept: "application/json, application/geo+json" } },
      async (respuesta) => {
        if (!respuesta.ok) throw new Error(`el servidor respondió ${respuesta.status}`);
        const texto = await respuesta.text();
        if (!texto.trim()) throw new Error("el servidor respondió vacío");
        try {
          return JSON.parse(texto) as T;
        } catch {
          throw new Error("el servidor no devolvió datos válidos");
        }
      },
    );
  }

  async enviar(url: string, datos: object): Promise<void> {
    const opciones = {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    };
    await this.pedir(url, opciones, async (respuesta) => {
      // Un 200 que no sea la confirmación (una página HTML, por ejemplo) no cuenta como enviado
      const json = (await respuesta.json().catch(() => null)) as {
        ok?: unknown;
        error?: unknown;
      } | null;
      if (respuesta.ok && json?.ok === true) return;
      throw new Error(
        typeof json?.error === "string"
          ? json.error
          : `el servidor respondió ${respuesta.status} sin confirmarlo`,
      );
    });
  }

  private async pedir<T>(
    url: string,
    opciones: RequestInit,
    leer: (respuesta: Response) => Promise<T>,
  ): Promise<T> {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), this.tiempoMaximo());
    try {
      return await leer(await fetch(url, { ...opciones, signal: control.signal }));
    } catch (e) {
      if (control.signal.aborted) throw new Error("el servidor no respondió a tiempo");
      if (e instanceof TypeError) throw new Error("no hay conexión con el servidor");
      throw e;
    } finally {
      clearTimeout(reloj);
    }
  }
}
