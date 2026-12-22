// Único sitio donde se eligen las implementaciones. El resto del código recibe lo que necesita ya montado.
import { CatalogoCapas } from "./aplicacion/catalogoCapas";
import { GestorCapas } from "./aplicacion/gestorCapas";
import { GestorConfiguracion } from "./aplicacion/gestorConfiguracion";
import { GestorNotificaciones } from "./aplicacion/gestorNotificaciones";
import { Publicaciones } from "./aplicacion/publicaciones";
import type { ClienteHttp, ListaEsperaAlertas, ServicioUbicacion } from "./aplicacion/puertos";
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
import { ConfiguracionRemota } from "./datos/configuracionRemota";
import { ContenidoWeb } from "./datos/contenidoWeb";
import { NotificacionesFirebase } from "./datos/notificacionesFirebase";
import { UbicacionDispositivo } from "./datos/ubicacionDispositivo";
import type { Capa } from "./dominio/capa";
import { esperaMs } from "./dominio/configuracion";
import { TEMAS } from "./dominio/notificacion";
import { configuracionIncluida, urlConfiguracion, web } from "./interfaz/entorno";

export interface Servicios {
  configuracion: GestorConfiguracion;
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

export function crearServicios(): Servicios {
  const almacen = new AlmacenDispositivo();
  const configuracion = new GestorConfiguracion(
    new ConfiguracionRemota(new ClienteFetch(), urlConfiguracion),
    almacen,
    configuracionIncluida,
  );
  const http = new ClienteFetch(() => esperaMs(configuracion.leer()));
  /** Cada capa tiene su cliente, porque a unas fuentes hay que esperarlas más que a otras. */
  const montar = (crear: (http: ClienteHttp) => Capa): Capa => {
    const capa: Capa = crear(new ClienteFetch(() => esperaMs(configuracion.leer(), capa.clave)));
    return capa;
  };
  const catalogo = new CatalogoCapas(CAPAS.map(montar));
  const gestor = new GestorCapas(catalogo, almacen, async () => {
    await configuracion.iniciar();
    return configuracion.leer().capas.alAbrir;
  });
  const configurarCapas = () => void gestor.configurar(configuracion.leer().capas);
  configuracion.suscribir(configurarCapas);
  configurarCapas();
  return {
    configuracion,
    catalogo,
    gestor,
    ubicacion: new UbicacionDispositivo(),
    publicaciones: new Publicaciones(new ContenidoWeb(http, web), catalogo),
    notificaciones: new GestorNotificaciones(TEMAS, new NotificacionesFirebase(), almacen),
    alertas: new AlertasWeb(http, web),
  };
}
