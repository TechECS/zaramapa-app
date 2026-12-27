import type { ClienteHttp, Contenido, RepositorioContenido } from "../aplicacion/puertos";
import type { Encuadre, Figura, Infografia, MapaDePost, Post, Video } from "../dominio/infografia";
import { crearCapaExplorar } from "./capas/explorar";
import { FUENTES } from "./fuentes";
import { leerMarkdown } from "./markdown";
import { cadena } from "./texto";

type Objeto = Record<string, unknown>;
const esObjeto = (v: unknown): v is Objeto => !!v && typeof v === "object";

/** El mapa de la web cuenta el zoom con teselas de 256 px y el de la app, con las de 512. */
const DIFERENCIA_ZOOM = 1;

function leerEncuadre(vista = ""): Encuadre | undefined {
  const [lat, lng, zoom] = vista.split(",").map(Number);
  if (![lat, lng, zoom].every((n) => Number.isFinite(n))) return undefined;
  return { centro: { lat: lat!, lng: lng! }, zoom: zoom! - DIFERENCIA_ZOOM };
}

function leerVideo(v: unknown): Video[] {
  if (!esObjeto(v)) return [];
  const [id, titulo] = [cadena(v.id), cadena(v.titulo)];
  return /^[\w-]{11}$/.test(id) && titulo ? [{ id, titulo }] : [];
}

/** «capas=bizi,motos&vista=41.65,-0.88,13», como en los enlaces al mapa de la web. */
function leerMapa(texto: string, web: string): MapaDePost | undefined {
  const partes = new Map(texto.split("&").map((p) => p.split("=") as [string, string]));
  const capas = (partes.get("capas") ?? "").split(",").filter(Boolean);
  if (!capas.length) return undefined;
  return { capas, encuadre: leerEncuadre(partes.get("vista")), url: `${web}/?${texto}` };
}

const lista = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

export class ContenidoWeb implements RepositorioContenido {
  constructor(
    private readonly http: ClienteHttp,
    private readonly web: string,
  ) {}

  /** Si la web aún no tiene `contenido.json`, sale vacío y la pantalla lo explica. */
  async publicado(): Promise<Contenido> {
    const json = await this.http.json<Objeto>(FUENTES.contenido(this.web)).catch((e: Error) => {
      if (/respondió 404|datos válidos/.test(e.message)) return {} as Objeto;
      throw e;
    });
    return {
      infografias: lista(json.infografias)
        .flatMap((v) => this.leerInfografia(v))
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
      capas: lista(json.capas).flatMap((v) => crearCapaExplorar(this.http, v, this.web) ?? []),
    };
  }

  /** Dirección entera, o vacía si no es de la propia web. */
  private propia(v: unknown): string {
    const ruta = cadena(v);
    const url = ruta.startsWith("/") ? this.web + ruta : ruta;
    return url.startsWith(`${this.web}/`) ? url : "";
  }

  private leerInfografia(v: unknown): Infografia[] {
    if (!esObjeto(v)) return [];
    const [url, imagen, titulo] = [this.propia(v.url), this.propia(v.imagen), cadena(v.titulo)];
    if (!titulo || !url || !imagen) return [];
    const { resumen, fecha } = v;
    return [
      {
        id: url,
        titulo,
        url,
        imagen,
        resumen: cadena(resumen),
        fecha: cadena(fecha),
        post: this.leerPost(v),
      },
    ];
  }

  private leerPost(v: Objeto): Post | undefined {
    const cuerpo = leerMarkdown(cadena(v.cuerpo), this.web);
    if (!cuerpo.length) return undefined;
    const tiktok = cadena(v.tiktok);
    return {
      tema: cadena(v.tema),
      firma: cadena(v.firma),
      figura: this.leerFigura(v.figura),
      cuerpo,
      mapa: leerMapa(cadena(v.mapa), this.web),
      videos: lista(v.videos).flatMap(leerVideo),
      tiktok: tiktok.startsWith("https://") ? tiktok : undefined,
    };
  }

  private leerFigura(v: unknown): Figura | undefined {
    if (!esObjeto(v)) return undefined;
    const imagen = this.propia(v.imagen);
    const proporcion = Number(v.ancho) / Number(v.alto);
    if (!imagen) return undefined;
    return {
      imagen,
      vector: this.propia(v.vector) || undefined,
      descripcion: cadena(v.alt),
      pie: cadena(v.pie),
      proporcion: Number.isFinite(proporcion) && proporcion > 0 ? proporcion : undefined,
    };
  }
}
