import type { Capa, Categoria } from "../dominio/capa";

export class CatalogoCapas {
  private readonly porClave = new Map<string, Capa>();
  private apagadas: ReadonlySet<string> = new Set();

  constructor(capas: readonly Capa[]) {
    for (const capa of capas) {
      if (this.porClave.has(capa.clave)) throw new Error(`Capa repetida: ${capa.clave}`);
      this.porClave.set(capa.clave, capa);
    }
  }

  /** Añade las capas que se conocen al leer la web. Las que ya estaban no se tocan. */
  registrar(capas: readonly Capa[]): void {
    for (const capa of capas)
      if (!this.porClave.has(capa.clave)) this.porClave.set(capa.clave, capa);
  }

  /** Estas capas dejan de existir para el resto de la app hasta que salgan de la lista. */
  apagar(claves: readonly string[]): void {
    this.apagadas = new Set(claves);
  }

  todas(): Capa[] {
    return [...this.porClave.values()].filter(({ clave }) => !this.apagadas.has(clave));
  }

  obtener(clave: string): Capa | undefined {
    return this.apagadas.has(clave) ? undefined : this.porClave.get(clave);
  }

  porCategoria(): { categoria: Categoria; capas: Capa[] }[] {
    const grupos = new Map<Categoria, Capa[]>();
    for (const capa of this.todas())
      grupos.set(capa.categoria, [...(grupos.get(capa.categoria) ?? []), capa]);
    return [...grupos].map(([categoria, capas]) => ({ categoria, capas }));
  }
}
