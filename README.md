# ZaraMapa para Android y iOS

La app de [ZaraMapa](https://www.zaramapa.es): lo que pasa en Zaragoza, en el mapa. Usa los mismos datos, la misma lógica y la misma identidad visual que la web.

**Estado: prototipo.** Para probarla en un Android 7 o posterior, descarga [zaramapa-pruebas.apk](https://github.com/TechECS/zaramapa-app/releases/download/pruebas/zaramapa-pruebas.apk). Se instala como «ZaraMapa Pruebas», aparte de la app definitiva.

## Qué hay y qué falta

|                                                 |                                                                                                             |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Mapa                                            | 14 capas de «Día a día», con ficha y datos en directo                                                       |
| Cerca                                           | Lo más próximo a tu posición, a 300 m, 500 m o 1 km                                                         |
| Infografías                                     | Preparada para leer lo publicado en la web; falta que la web genere `contenido.json`                        |
| Explorar Zaragoza                               | Pendiente: hoy esas capas son código de la web y hay que pasarlas a datos                                   |
| Zona regulada, antenas, zonas inundables y aire | Pendientes                                                                                                  |
| iOS                                             | El código es el mismo; faltan la cuenta de Apple, la firma y copiar la letra del mapa en el proyecto de iOS |
| Tiendas                                         | Pendiente: firma propia y fichas                                                                            |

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

`src/compartido/web/`, `src/marca/iconos.js`, `tokens.css`, las fuentes y los logos son copias de [ZaraMapa](https://github.com/TechECS/ZaraMapa) y [zaramapa-marca](https://github.com/TechECS/zaramapa-marca). No se editan aquí: un test compara su huella. Para actualizarlas:

```bash
node scripts/sincronizar.mjs ../ZaraMapa ../zaramapa-marca
npm run recursos   # si han cambiado los iconos, el logo o la letra
```

## Desarrollo

Necesitas Node 22 y Android Studio (o Xcode, en Mac).

```bash
npm ci
npm run android      # compila y abre la app en el emulador o el teléfono conectado
npm run comprobar    # tipos, lint, formato y tests
```

## Flujo de trabajo

- Ramas desde `develop` con prefijo `feat/`, `fix/`, `style/`, `docs/` o `chore/`.
- Commits en Conventional Commits y en español: `tipo(ámbito): descripción`.
- PR contra `develop`, fusionado con squash. `main` es producción.

| Cuándo              | Qué hace GitHub                                                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR                  | Tipos, lint, formato, tests, título y empaquetado (`ci.yml`)                                                                                                      |
| Cambio en `develop` | Compila el APK, lo recorre en un Android simulado y lo publica en [pruebas](https://github.com/TechECS/zaramapa-app/releases/tag/pruebas) (`android-pruebas.yml`) |

El APK de pruebas va firmado con la clave de desarrollo de React Native, que es pública: sirve para probar, no para distribuir. La versión definitiva usará una clave propia guardada en los secretos de GitHub.

## Privacidad

La ubicación se usa solo dentro del teléfono. La app no tiene cuentas, anuncios ni analítica.

## Licencia

Código: [AGPL-3.0](LICENSE.txt), como la web. El nombre, el logo, los iconos y la identidad visual de ZaraMapa son de TechECS_EU, con todos los derechos reservados. Las fuentes Bricolage Grotesque e Inter tienen licencia SIL OFL 1.1 (`src/marca/fuentes/`).

Las fuentes de los datos se detallan en la app, en «Más».
