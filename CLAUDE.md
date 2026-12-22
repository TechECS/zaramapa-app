# Reglas de la app de ZaraMapa

Para Claude y para cualquier persona que trabaje en el repositorio. Con este archivo y los documentos que enlaza se puede retomar o replicar el proyecto desde cero. Si algo se contradice, manda lo que diga la persona responsable (TechECS); después, este archivo.

| Para saber…                                                 | Documento                                                   |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| Qué es la app, de dónde salen los datos y el plan           | [docs/guia-del-proyecto.md](docs/guia-del-proyecto.md)      |
| Arquitectura, desarrollo y qué hace GitHub en cada caso     | [README.md](README.md)                                      |
| Las normas con detalle                                      | [docs/normas.md](docs/normas.md)                            |
| Qué recibe la app de la web (`contenido.json`)              | [docs/contenido.md](docs/contenido.md)                      |
| Notificaciones: preparar Firebase, enviar y añadir un aviso | [docs/notificaciones.md](docs/notificaciones.md)            |
| Cambiar valores sin reinstalar la app                       | [docs/configuracion.md](docs/configuracion.md)              |
| Cómo se distribuye                                          | [docs/distribucion.md](docs/distribucion.md)                |
| Marca                                                       | [zaramapa-marca](https://github.com/TechECS/zaramapa-marca) |

## Alcance

- Desde el proyecto de la app solo se edita este repositorio. Los demás de ZaraMapa se pueden leer, preguntando antes; sus cambios se hacen en el proyecto de Claude «Code:ZaraMapa».
- Las copias de la web y de la marca (`sincronizado.lock.json` y `marca.lock.json`) no se editan aquí.

## Git y despliegue

- Ramas desde `develop`, PR contra `develop` y squash, con «Comprobar PR» en verde.
- La rama de un PR se borra sola al fusionarlo (`borrar-ramas-fusionadas.yml`), si no se ha seguido trabajando en ella. Es una norma de todos los repositorios de ZaraMapa: uno nuevo lleva este workflow desde el principio.
- [Conventional Commits](https://www.conventionalcommits.org/es/) en español, concisos, que expliquen el qué y el porqué.
- Los commits van solo con el nombre y el correo de la persona responsable configurados en Git: sin `Co-authored-by` ni otra referencia a la IA, tampoco en el mensaje del squash. Su uso se puede mencionar en la descripción del PR o en el README.
- Nada de `amend`, `rebase` ni `push --force` sin que lo confirme antes la persona responsable.
- En `develop` se puede fusionar avisando y comprobando después el APK de pruebas.
- `configuracion/produccion.json` también es producción, aunque esté en `develop`: solo se cambia si la persona responsable lo pide o lo confirma.
- `main` es producción y solo avanza si la persona responsable lo pide o lo confirma.
- Nadie envía una notificación de verdad sin que lo confirme la persona responsable.

## Código

- Principios SOLID y código limpio. `dominio` no depende de nada; `aplicacion`, solo de `dominio`; `interfaz` no importa `datos`. Las implementaciones se eligen en `src/composicion.ts`.
- Una capa nueva es un archivo en `src/datos/capas/` más su registro, con su test en `tests/`.
- Lo que cambia entre pruebas y producción se define solo en `entornos.json` y, si debe poder cambiarse sin reinstalar la app, en `configuracion/`.
- Expo cambia mucho entre versiones: consulta la documentación de la que se usa (https://docs.expo.dev/versions/v58.0.0/) y añade dependencias con `npx expo install`.
- Antes de terminar: `npm run comprobar` sin errores.

## Marca e interfaz

- La guía de `zaramapa-marca` se sigue en todos los elementos gráficos. Un color, un icono o un logo nuevo se añade primero allí.
- Solo los colores de `src/marca/tema.ts` y los iconos de la marca; nunca emojis. Única excepción: el panel de llegadas.
- Familias de iconos: naranja para tráfico, marino para transporte, cielo para servicios y amarillo para Explorar.
- Un estado nunca se indica solo con el color, y lo que se toca mide al menos 44 px.
- Lo público ya publicado (web, infografías y vídeos) no cambia de aspecto. En los entornos internos y de pruebas hay más libertad.

## Contenido público

- El repositorio y la app son públicos, y también sus commits, PR y documentación: nada de claves, datos personales, contenido de ZaraMapa sin publicar ni detalles técnicos o de seguridad de los entornos.
- Los nombres que no deben aparecer en público están en las instrucciones del proyecto de Claude, no aquí. Ante la duda, pregunta antes de publicar.

## Distribución

- Solo Android, y solo por GitHub. Google Play llegará más adelante; en iPhone se usa la web. La App Store no está prevista, pero no cierres esa puerta.
- No añadas compilación de iOS ni publicación en tiendas sin que se pida.

## Forma de trabajar

- Toca solo los archivos necesarios, lee solo lo relevante y pregunta en una frase cuando falte un dato, en vez de explorar a ciegas.
- Responde de forma concisa. A quien escriba en español, en español, con explicaciones sencillas y capturas en tamaño móvil.

## Replicar el proyecto

1. Clona el repositorio, instala y arranca como explica el [README](README.md#desarrollo). `npm ci` genera los colores, los iconos y la letra a partir de la marca.
2. En GitHub: `develop` como rama por defecto, para que aparezcan los workflows que se lanzan a mano, y Actions con permiso de escritura para publicar el APK.
3. Crea el proyecto de Firebase y sus dos secretos, `GOOGLE_SERVICES_JSON` y `FIREBASE_CUENTA_SERVICIO`, con la [guía](docs/notificaciones.md#preparar-firebase-una-sola-vez). Sin ellos la app funciona, pero sin notificaciones.
4. En Claude, crea un proyecto con este repositorio y pon en sus instrucciones las reglas de este archivo, más lo que no se puede escribir en público.
5. Un cambio en `develop` compila, prueba y publica el APK de pruebas.
