import type { ClienteHttp, RepositorioContenido } from "../aplicacion/puertos";
import type { Infografia } from "../dominio/infografia";
import { FUENTES, WEB } from "./fuentes";
import { cadena } from "./texto";

const absoluta = (ruta: string) => (ruta.startsWith("/") ? WEB + ruta : ruta);

function leerInfografia(v: unknown): Infografia[] {
  if (!v || typeof v !== "object") return [];
  const o = v as Record<string, unknown>;
  const url = absoluta(cadena(o.url));
  const imagen = absoluta(cadena(o.imagen));
  const titulo = cadena(o.titulo);
  // Solo se aceptan direcciones de la propia web
  if (!titulo || ![url, imagen].every((d) => d.startsWith(`${WEB}/`))) return [];
  return [{ id: url, titulo, url, imagen, resumen: cadena(o.resumen), fecha: cadena(o.fecha) }];
}

/**
 * Infografías publicadas, leídas de `contenido.json` de la web. Ese archivo todavía no existe: mientras no
 * esté, la lista sale vacía y la pantalla lo explica.
 */
export class ContenidoWeb implements RepositorioContenido {
  constructor(private readonly http: ClienteHttp) {}

  async infografias(): Promise<Infografia[]> {
    const json = await this.http
      .json<{ infografias?: unknown }>(FUENTES.contenido)
      .catch((e: Error) => {
        if (/respondió 404|datos válidos/.test(e.message)) return { infografias: [] };
        throw e;
      });
    const lista = Array.isArray(json.infografias) ? json.infografias : [];
    return lista.flatMap(leerInfografia).sort((a, b) => b.fecha.localeCompare(a.fecha));
  }
}
