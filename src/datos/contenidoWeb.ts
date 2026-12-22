import type { ClienteHttp, RepositorioContenido } from "../aplicacion/puertos";
import type { Infografia } from "../dominio/infografia";
import { FUENTES } from "./fuentes";
import { cadena } from "./texto";

function leerInfografia(v: unknown, web: string): Infografia[] {
  if (!v || typeof v !== "object") return [];
  const o = v as Record<string, unknown>;
  const absoluta = (ruta: string) => (ruta.startsWith("/") ? web + ruta : ruta);
  const url = absoluta(cadena(o.url));
  const imagen = absoluta(cadena(o.imagen));
  const titulo = cadena(o.titulo);
  // Solo se aceptan direcciones de la propia web
  if (!titulo || ![url, imagen].every((d) => d.startsWith(`${web}/`))) return [];
  return [{ id: url, titulo, url, imagen, resumen: cadena(o.resumen), fecha: cadena(o.fecha) }];
}

/**
 * Infografías publicadas, leídas de `contenido.json` de la web de cada entorno. Si la web aún no lo tiene, la
 * lista sale vacía y la pantalla lo explica.
 */
export class ContenidoWeb implements RepositorioContenido {
  constructor(
    private readonly http: ClienteHttp,
    private readonly web: string,
  ) {}

  async infografias(): Promise<Infografia[]> {
    const json = await this.http
      .json<{ infografias?: unknown }>(FUENTES.contenido(this.web))
      .catch((e: Error) => {
        if (/respondió 404|datos válidos/.test(e.message)) return { infografias: [] };
        throw e;
      });
    const lista = Array.isArray(json.infografias) ? json.infografias : [];
    return lista
      .flatMap((v) => leerInfografia(v, this.web))
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }
}
