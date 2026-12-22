import type { EmisorHttp, ListaEsperaAlertas } from "../aplicacion/puertos";
import type { SolicitudAlertas } from "../dominio/alertas";
import { FUENTES } from "./fuentes";

/** Apunta en la lista de espera de la web de cada entorno, la misma que usa su formulario. */
export class AlertasWeb implements ListaEsperaAlertas {
  constructor(
    private readonly http: EmisorHttp,
    private readonly web: string,
  ) {}

  async apuntar(solicitud: SolicitudAlertas): Promise<void> {
    await this.http.enviar(FUENTES.listaEspera(this.web), {
      ...solicitud,
      email: solicitud.email.trim(),
      medio: solicitud.medio.trim(),
      comentario: solicitud.comentario.trim(),
    });
  }
}
