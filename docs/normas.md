# Normas de ZaraMapa en la app

Son las del proyecto ZaraMapa (el `CLAUDE.md` de la web y la guía de marca), aplicadas a este repositorio. Si algo se contradice, manda la [guía de marca](https://github.com/TechECS/zaramapa-marca/blob/main/brand/brand-guide.md).

## Alcance

Desde el proyecto de la app solo se edita `zaramapa-app`. Los demás repositorios de ZaraMapa se pueden consultar para ver cómo funcionan, preguntando antes a la persona responsable, pero solo para leer. Si la app necesita un cambio en ellos, se pide en el proyecto de Claude «Code:ZaraMapa».

## Git

1. Rama desde `develop` con prefijo `feat/`, `fix/`, `style/`, `docs/`, `ci/` o `chore/`.
2. Commits en [Conventional Commits](https://www.conventionalcommits.org/es/) y en español: `tipo(ámbito): descripción`. El título del PR es el del commit principal. Son concisos y explican el qué y el porqué.
   - Van con el nombre y el correo de la persona responsable, sin coautoría ni otra referencia a la IA. Su uso se puede mencionar en la descripción del PR o en el README.
   - Nada de `amend`, `rebase` ni `push --force` sin que lo confirme antes la persona responsable.
3. PR contra `develop`, fusionado con squash y con «Comprobar PR» en verde. Antes, `git merge origin/develop` en la rama.
   - La rama de un PR se borra sola al fusionarlo (`borrar-ramas-fusionadas.yml`), si no se ha seguido trabajando en ella. Es una norma de todos los repositorios de ZaraMapa: uno nuevo lleva este workflow desde el principio.
4. Producción no es un merge: `main` avanza hasta `develop` (`git push origin origin/develop:main`), y solo cuando lo pide o lo confirma la persona responsable. Antes, `git merge-base --is-ancestor origin/main origin/develop` debe pasar sin error; si `main` tiene algo que `develop` no, primero se hace `git merge origin/main` en `develop`.
5. Un conflicto en un archivo generado o copiado no se resuelve eligiendo una versión: se combina el origen y se vuelve a copiar.
6. En `develop` se puede fusionar sin pedir permiso, salvo un cambio en `configuracion/produccion.json`: llega a los usuarios al fusionarlo, así que antes lo pide o lo confirma la persona responsable. Tras fusionar, se avisa a la persona responsable y se comprueba que el APK de pruebas se publica y lleva el cambio.
7. El repositorio y la app son públicos: ni claves, ni datos personales, ni contenido de ZaraMapa sin publicar, ni detalles técnicos o de seguridad de los entornos.
8. Cada cambio toca solo los archivos necesarios.

## Código

- **Una responsabilidad por archivo.** Una capa, una fuente o una pantalla tienen el suyo.
- **Abierto a añadir, cerrado a tocar.** Una capa nueva cumple el contrato `Capa` y se registra; el mapa y las pantallas no cambian.
- **Las dependencias apuntan hacia dentro.** `dominio` no depende de nada, `aplicacion` define lo que necesita en `puertos.ts` y `datos` lo implementa. ESLint lo comprueba.
- **Todo en español:** nombres, comentarios y textos. Un comentario explica por qué, no qué.
- **Los fallos se dicen.** Si una fuente no responde, se avisa y se conserva lo que ya se veía. Nunca se enseña un dato inventado o caducado como si fuera actual.
- **Lo que se copia no se edita.** Ni la lógica de la web, ni la marca, ni lo generado (`*.generado.ts` y las imágenes de `assets/`).
- Antes de terminar, `npm run comprobar` sin errores. Lo nuevo lleva su test.
- Si cambia la interfaz, se revisa a unos 412 px de ancho y se miran las capturas del Android simulado (Actions → APK de pruebas → «capturas»).

## Marca

- **Colores:** solo los de `src/marca/tema.ts`, cada uno para su función. Un color, un icono o un logo nuevo se añade primero en `zaramapa-marca` y llega aquí sincronizado.

  | Color                    | En la app                                                           |
  | ------------------------ | ------------------------------------------------------------------- |
  | Naranja `#E05A36`        | Acento: línea de la cabecera, pestaña activa, marcadores de tráfico |
  | Naranja oscuro `#C4421F` | Botones y pastillas activas con texto blanco                        |
  | Marino `#1D233D`         | Texto, cabecera, marcadores de transporte                           |
  | Amarillo `#F7C06D`       | Atención, «por confirmar» y app de pruebas                          |
  | Crema `#FCF7F2`          | Fondo                                                               |
  | Azul cielo `#8ECAE6`     | Servicios y «todo bien»                                             |

- **Letra:** Bricolage Grotesque en títulos e Inter en el resto.
- **Iconos:** solo los de la marca, con `<Icono>` o los marcadores generados. Nunca emojis. `barrier` se llama **Obra**.
- **Única excepción:** el panel de llegadas de bus, tranvía y Cercanías, con sus propios colores.
- **Familias de iconos:** naranja para tráfico, marino para transporte, azul cielo para servicios y amarillo para Explorar. Cuando el marcador indica un estado (barato o caro, abierta o por confirmar), toma el color del estado.
- **Lo ya publicado no cambia de aspecto** sin preguntar. Mientras la app sea un prototipo hay más libertad.
- **Entornos:** «ZaraMapa Pruebas» lleva icono amarillo, línea amarilla y la etiqueta «Pruebas». La app definitiva lleva icono marino y acento naranja.
- Las decisiones de marca abiertas no se cambian sin preguntar.

## Entornos

Hay dos, y no se mezclan. Lo que cambia entre ellos se define solo en `entornos.json`; el resto del código lo lee de ahí y nunca escribe la dirección de un entorno a mano. La única excepción son los valores que se cambian sin reinstalar la app, que tienen un archivo por entorno en [`configuracion/`](configuracion.md).

|                             | App de pruebas               | App definitiva                  |
| --------------------------- | ---------------------------- | ------------------------------- |
| Sale de                     | `develop`                    | `main`                          |
| Infografías                 | Web de pruebas               | Web de producción               |
| Temas de las notificaciones | `pruebas-…`                  | `produccion-…`                  |
| Configuración               | `configuracion/pruebas.json` | `configuracion/produccion.json` |
| Datos de las capas          | Web de producción            | Web de producción               |

Los datos de las capas son los mismos en las dos porque son datos reales de la ciudad, no contenido en revisión.

## Accesibilidad

- Lo que se toca mide al menos 44 px y tiene un nombre que lee el lector de pantalla.
- Un estado nunca se indica solo con el color: lleva texto o icono.
- El texto cumple el contraste AA y crece con el tamaño de letra del teléfono.

## Datos y privacidad

- Cada capa declara su fuente, que se ve en la ficha y en «Más».
- Antes de añadir una fuente se comprueba que su licencia permite usarla.
- La ubicación se pide solo al usarla y no sale del teléfono. No hay cuentas, anuncios ni analítica.
- El formulario de «Alertas» es lo único que recoge datos personales: exige consentimiento y enlaza la política de privacidad. No se envían registros de prueba a la lista de espera real.
- Las notificaciones vienen desactivadas y cada tema se elige por separado. Nadie envía una sin que lo confirme la persona responsable.
- Algunos servicios públicos no responden fuera de España. Antes de dar uno por roto, se prueba desde España.
