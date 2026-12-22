import type { Capa } from "../dominio/capa";
import type { Infografia } from "../dominio/infografia";
import type { CatalogoCapas } from "./catalogoCapas";
import type { RepositorioContenido } from "./puertos";

/** Lo publicado en la web. Al leerlo, sus capas quedan disponibles en el mapa. */
export class Publicaciones {
  constructor(
    private readonly contenido: RepositorioContenido,
    private readonly catalogo: CatalogoCapas,
  ) {}

  async infografias(): Promise<Infografia[]> {
    return (await this.leer()).infografias;
  }

  async capas(): Promise<Capa[]> {
    return (await this.leer()).capas;
  }

  private async leer() {
    const { infografias, capas } = await this.contenido.publicado();
    this.catalogo.registrar(capas);
    // La que ya estaba registrada es la que el mapa conoce
    return { infografias, capas: capas.flatMap((c) => this.catalogo.obtener(c.clave) ?? []) };
  }
}
