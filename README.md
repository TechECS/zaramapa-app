# ZaraMapa para Android

La app de [ZaraMapa](https://www.zaramapa.es): lo que pasa en Zaragoza, en el mapa. Usa los mismos datos, la misma lógica y la misma identidad visual que la web.

**Estado: prototipo.** Para probarla en un Android 7 o posterior, descarga [zaramapa-pruebas.apk](https://github.com/TechECS/zaramapa-app/releases/download/pruebas/zaramapa-pruebas.apk). Se instala como «ZaraMapa Pruebas», aparte de la app definitiva.

**En iPhone** no hay app por ahora: se usa la web en la pantalla de inicio.

## Documentación

- [Guía del proyecto](docs/guia-del-proyecto.md): qué es, de dónde salen los datos, cómo llega lo que se publica en la web y el plan.
- [Normas de ZaraMapa en la app](docs/normas.md): git, código, marca, accesibilidad y datos.
- [Notificaciones](docs/notificaciones.md): cómo se envía un aviso y qué hay que preparar en Firebase.
- [Configuración a distancia](docs/configuracion.md): qué se cambia sin reinstalar la app y cómo.
- [Distribución](docs/distribucion.md): Android por GitHub, Google Play más adelante e iPhone con la web.

## Qué hay y qué falta

|                                                        |                                                                                |
| ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Mapa                                                   | 14 capas de «Día a día», con ficha y datos en directo                          |
| Cerca                                                  | Lo más próximo a tu posición, a 300 m, 500 m o 1 km                            |
| Infografías                                            | Lo publicado en la web de cada entorno ([`contenido.json`](docs/contenido.md)) |
| Alertas                                                | Lista de espera del servicio para periodistas                                  |
| Explorar Zaragoza                                      | Las capas publicadas en `contenido.json`, con sus datos                        |
| Zona regulada, antenas, zonas inundables y tarjeta bus | Pendientes                                                                     |
| Google Play                                            | Más adelante                                                                   |
| App Store                                              | No previsto, pero posible: el código sirve también para iOS                    |

## Arquitectura

React Native con Expo, TypeScript estricto y MapLibre. Las dependencias apuntan siempre hacia dentro, y ESLint lo comprueba.

```
src/
  dominio/      Qué es una capa, un elemento, una distancia. Sin dependencias.
  aplicacion/   Qué hace la app: encender capas, refrescar, buscar cerca. Define lo que necesita de fuera (puertos.ts).
  datos/        Cómo se consigue: un archivo por fuente, HTTP, almacén y ubicación.
  interfaz/     Pantallas, componentes y mapa.
  marca/        Colores, letra e iconos.
  compartido/   Lógica de la web, copiada tal cual.
  composicion.ts  Une las piezas. Es el único sitio que conoce las implementaciones.
```

### Añadir una capa

1. Crea un archivo en `src/datos/capas/` que cumpla el contrato `Capa` (`src/dominio/capa.ts`).
2. Regístrala en `src/composicion.ts`.

El mapa, el panel «Capas», «Cerca» y la ficha la recogen solos.

### Lo que se comparte con la web

| Qué                                                       | Origen                                                      | Cómo llega                                                                    |
| --------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Colores, iconos, letra y logos (`marca.lock.json`)        | [zaramapa-marca](https://github.com/TechECS/zaramapa-marca) | Solo: un PR automático que se fusiona en `develop` si pasa las comprobaciones |
| Lógica de las fuentes de datos (`sincronizado.lock.json`) | ZaraMapa                                                    | `node scripts/sincronizar.mjs ../ZaraMapa`                                    |

Las copias no se editan aquí: los tests comparan su huella.

`npm run recursos` crea a partir de la marca los colores del código, los marcadores del mapa, los iconos de la app y la letra del mapa. Se lanza solo al instalar y el resultado no se sube al repositorio.

## Desarrollo

Necesitas Node 22 y Android Studio.

```bash
npm ci
npm run android      # compila y abre la app en el emulador o el teléfono conectado
npm run comprobar    # tipos, lint, formato y tests
```

## Flujo de trabajo

Ramas desde `develop`, Conventional Commits en español y PR con squash. El detalle está en las [normas](docs/normas.md).

| Cuándo                          | Qué hace GitHub                                                                                                                                                   |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR                              | Tipos, lint, formato, tests, título y empaquetado (`ci.yml`)                                                                                                      |
| Cambio en `develop`             | Compila el APK, lo recorre en un Android simulado y lo publica en [pruebas](https://github.com/TechECS/zaramapa-app/releases/tag/pruebas) (`android-pruebas.yml`) |
| Cambio solo en `configuracion/` | Nada: las apps instaladas lo leen del archivo, sin compilar                                                                                                       |
| PR fusionado                    | Borra su rama, si no se ha seguido trabajando en ella (`borrar-ramas-fusionadas.yml`)                                                                             |
| A mano                          | Envía una notificación a quien se haya apuntado (`enviar-aviso.yml`)                                                                                              |

El APK de pruebas va firmado con la clave de desarrollo de React Native, que es pública: sirve para probar, no para distribuir. La versión definitiva usará una clave propia guardada en los secretos de GitHub.

## Privacidad

La ubicación se usa solo dentro del teléfono. La app no tiene cuentas, anuncios ni analítica.

Las notificaciones son voluntarias. Al activar una, Firebase (Google) crea un identificador del teléfono para poder entregarla; antes no se crea ninguno. ZaraMapa no guarda quién se ha apuntado.

## Licencia

Código: [AGPL-3.0](LICENSE.txt), como la web. El nombre, el logo, los iconos y la identidad visual de ZaraMapa son de TechECS_EU, con todos los derechos reservados. Las fuentes Bricolage Grotesque e Inter tienen licencia SIL OFL 1.1 (`src/marca/fuentes/`).

Las fuentes de los datos se detallan en la app, en «Más».
