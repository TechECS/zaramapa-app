// Único sitio donde se eligen las implementaciones. El resto del código recibe lo que necesita ya montado.
import { CatalogoCapas } from "./aplicacion/catalogoCapas";
import { GestorCapas } from "./aplicacion/gestorCapas";
import { GestorNotificaciones } from "./aplicacion/gestorNotificaciones";
import { Publicaciones } from "./aplicacion/publicaciones";
import type { ListaEsperaAlertas, ServicioUbicacion } from "./aplicacion/puertos";
import { AlertasWeb } from "./datos/alertasWeb";
import { AlmacenDispositivo } from "./datos/almacenDispositivo";
import { capaBizi } from "./datos/capas/bizi";
import { capaCamaras } from "./datos/capas/camaras";
import { capaCercanias } from "./datos/capas/cercanias";
import { capaFarmacias } from "./datos/capas/farmacias";
import { capaGasolineras } from "./datos/capas/gasolineras";
import { capaIncidencias } from "./datos/capas/incidencias";
import {
  capaAparcabicis,
  capaCargaDescarga,
  capaMotos,
  capaParkings,
  capaRecarga,
  capaTaxis,
} from "./datos/capas/puntosFijos";
import { capaBus, capaTranvia } from "./datos/capas/transporteUrbano";
import { ClienteFetch } from "./datos/clienteHttp";
import { ContenidoWeb } from "./datos/contenidoWeb";
import { NotificacionesFirebase } from "./datos/notificacionesFirebase";
import { UbicacionDispositivo } from "./datos/ubicacionDispositivo";
import { TEMAS } from "./dominio/notificacion";
import { web } from "./interfaz/entorno";

export interface Servicios {
  catalogo: CatalogoCapas;
  gestor: GestorCapas;
  ubicacion: ServicioUbicacion;
  publicaciones: Publicaciones;
  notificaciones: GestorNotificaciones;
  alertas: ListaEsperaAlertas;
}

/** Orden en el que salen en «Capas». */
const CAPAS = [
  capaGasolineras,
  capaIncidencias,
  capaParkings,
  capaRecarga,
  capaCargaDescarga,
  capaCamaras,
  capaMotos,
  capaAparcabicis,
  capaBizi,
  capaBus,
  capaTranvia,
  capaCercanias,
  capaTaxis,
  capaFarmacias,
];
/** Las que salen encendidas cada vez que se abre la app. */
const CAPAS_INICIALES = ["gasolineras", "camaras"];

export function crearServicios(): Servicios {
  const http = new ClienteFetch();
  const almacen = new AlmacenDispositivo();
  const catalogo = new CatalogoCapas(CAPAS.map((crear) => crear(http)));
  return {
    catalogo,
    gestor: new GestorCapas(catalogo, almacen, CAPAS_INICIALES),
    ubicacion: new UbicacionDispositivo(),
    publicaciones: new Publicaciones(new ContenidoWeb(http, web), catalogo),
    notificaciones: new GestorNotificaciones(TEMAS, new NotificacionesFirebase(), almacen),
    alertas: new AlertasWeb(http, web),
  };
}
