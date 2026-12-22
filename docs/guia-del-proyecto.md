# Guía del proyecto

## Qué es

La app móvil de [ZaraMapa](https://www.zaramapa.es), un proyecto de TechECS que reúne en un mapa los datos abiertos de Zaragoza. Sirve para resolver el día a día (dónde aparcar, cuándo pasa el bus, qué farmacia está de guardia) y para llegar a las infografías que se publican en la web.

La web es la referencia. La app no tiene contenido propio: enseña los mismos datos con la misma lógica y la misma marca.

## Repositorios

| Repositorio                                                           | Qué aporta a la app                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------- |
| `TechECS/ZaraMapa` (privado)                                          | La web, las copias de datos y la lógica para leer cada fuente |
| [`TechECS/zaramapa-marca`](https://github.com/TechECS/zaramapa-marca) | Colores, iconos, letra y logo                                 |
| `TechECS/zaramapa-app` (este)                                         | La app                                                        |

La app recibe copias de los otros dos y no las edita. Cómo se actualizan: [README](../README.md#lo-que-se-comparte-con-la-web).

## Secciones de la app

- **Mapa:** las capas encendidas, una ficha para cada elemento y el botón «Capas».
- **Cerca:** lo más próximo a tu posición.
- **Infografías:** los posts publicados en la web. Cada uno se lee en la app y abre el mapa con sus capas.
- **Alertas:** el servicio para periodistas, aún en lista de espera.
- **Más:** notificaciones, enlaces, privacidad y fuentes de los datos.

«Alertas» explica el servicio y apunta a la misma lista de espera que la web de cada entorno. Es lo único de la app que recoge datos personales, y solo al enviar el formulario. Sus textos y precios (`src/dominio/alertas.ts` y `PantallaAlertas.tsx`) se cambian a la vez que los de la web.

## De dónde salen los datos

Todas las direcciones están en `src/datos/fuentes.ts`, salvo la web de cada entorno, que está en `entornos.json`.

| Datos                                        | Fuente                                                                                          | Se renuevan                             |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------- |
| Mapa base                                    | Instituto Geográfico Nacional (CC BY 4.0)                                                       |                                         |
| Gasolineras                                  | Ministerio para la Transición Ecológica, a través de la web                                     | 30 min                                  |
| Bizi                                         | GBFS del operador                                                                               | 1 min                                   |
| Trenes y salidas de Cercanías                | Renfe, a través de la web                                                                       | 30 s                                    |
| Bus y tranvía                                | Ayuntamiento de Zaragoza; la lista de paradas de tranvía, de IDEZar si la principal viene vacía | Tiempos, cada 30 s con la ficha abierta |
| Farmacias de guardia                         | Ayuntamiento, con datos del Colegio de Farmacéuticos                                            | 5 min                                   |
| Obras e incidencias                          | [obraseincidenciaszaragoza.es](https://obraseincidenciaszaragoza.es)                            | 10 min                                  |
| Parkings, recarga, carga y descarga, cámaras | Copias que prepara la web a partir del Ayuntamiento, la DGT y OpenStreetMap                     | Al abrir la app                         |
| Taxis, aparcabicis, motos                    | Ayuntamiento                                                                                    | Al abrir la app                         |

## Cómo llega a la app lo que se publica en la web

| Qué                                                       | Cómo                                                                                         |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Datos de una capa que ya existe                           | Solo, al renovarse                                                                           |
| Una infografía                                            | Sola: la app lee [`contenido.json`](contenido.md) de la web de su entorno                    |
| Una capa de «Explorar Zaragoza»                           | Sola, cuando la web la publique [como datos](contenido.md) (pendiente en la web)             |
| Capas al abrir, interruptores, esperas y aviso de versión | Con un cambio en [`configuracion/`](configuracion.md), sin versión nueva                     |
| Una capa nueva de «Día a día»                             | Con un cambio en este repositorio y una versión nueva                                        |
| Un cambio de marca                                        | Con un PR automático de `zaramapa-marca` a `develop`. Se ve al instalar la versión siguiente |
| Un cambio en la lógica compartida                         | Con `scripts/sincronizar.mjs` y una versión nueva                                            |

Los borradores y lo programado no llegan a la app hasta que se publican en la web.

## Plan

1. **Prototipo de Android** (ahora): mapa, 14 capas, «Cerca» e «Infografías».
2. **Completar «Día a día»:** zona regulada, antenas, zonas inundables y tarjeta bus. Esta última usa datos sin licencia abierta, y hay que resolverlo antes.
3. **Contenido de la web:** `contenido.json` y capas de Explorar como datos. Necesita cambios en la web.
4. **Google Play:** clave de firma propia, ficha y pruebas.

La distribución se explica en [distribucion.md](distribucion.md).
