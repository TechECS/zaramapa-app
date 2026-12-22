import type { ClienteHttp, RepositorioConfiguracion } from "../aplicacion/puertos";

/** El archivo de `configuracion/` del entorno de la app, en la dirección que dice `entornos.json`. */
export class ConfiguracionRemota implements RepositorioConfiguracion {
  constructor(
    private readonly http: ClienteHttp,
    private readonly url: string,
  ) {}

  publicada(): Promise<unknown> {
    return this.http.json(this.url);
  }
}
