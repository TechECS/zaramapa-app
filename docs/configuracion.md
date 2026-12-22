# Configuración a distancia

Algunos valores de la app se cambian sin compilar ni reinstalar: están en un archivo por entorno, y cada app instalada lee el suyo.

| Entorno    | Archivo                                                             | Dirección que lee la app                                                                  |
| ---------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Pruebas    | [`configuracion/pruebas.json`](../configuracion/pruebas.json)       | https://raw.githubusercontent.com/TechECS/zaramapa-app/develop/configuracion/pruebas.json |
| Producción | [`configuracion/produccion.json`](../configuracion/produccion.json) | https://raw.githubusercontent.com/TechECS/zaramapa-app/main/configuracion/produccion.json |

La app definitiva aún no existe, pero al compilarla con `APP_ENTORNO=produccion` leerá su archivo sin cambiar nada más.

## Cambiar un valor

En pruebas:

1. Edita `configuracion/pruebas.json` en una rama y abre un PR contra `develop`. «Comprobar PR» rechaza un valor no válido o una capa que no existe.
2. Al fusionarlo llega a las apps de pruebas, sin compilar nada. GitHub tarda hasta 5 minutos en servir el archivo nuevo.

En producción, el cambio se hace en `configuracion/produccion.json` y llega a los usuarios cuando está en `main`, así que **solo se pasa si la persona responsable lo pide o lo confirma**, como todo lo demás. Si es urgente y `develop` lleva cambios que aún no deben salir, va en un PR contra `main` que solo toque ese archivo, y después `main` se fusiona en `develop`.

Para deshacerlo, se revierte el PR.

## Valores

| Valor                    | Qué hace                                                                                        | Tipo y límites                             | Inicial                  |
| ------------------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------ |
| `capas.alAbrir`          | Capas encendidas al abrir, para quien no haya cambiado las suyas                                | Lista de claves de capa                    | `gasolineras`, `camaras` |
| `capas.apagadas`         | Capas retiradas: desaparecen del mapa, de «Capas», de «Cerca» y de «Más»                        | Lista de claves de capa                    | Ninguna                  |
| `secciones.apagadas`     | Secciones retiradas del menú inferior                                                           | Lista de `cerca`, `infografias`, `alertas` | Ninguna                  |
| `esperaSegundos.general` | Cuánto se espera a que responda un servicio antes de dar error                                  | Número, de 5 a 120                         | 20                       |
| `esperaSegundos.porCapa` | Lo mismo, solo para los servicios de una capa                                                   | Objeto: clave de capa y número, de 5 a 120 | `gasolineras`: 40        |
| `version.recomendada`    | Las apps con un número de compilación menor avisan de que hay una versión nueva. Con 0, ninguna | Entero, 0 o más                            | 0                        |
| `version.descarga`       | Dónde se descarga la versión nueva                                                              | Dirección `https://`                       | La descarga del entorno  |

Claves de capa: `gasolineras`, `incidencias`, `parkings`, `recarga`, `carga-descarga`, `camaras`, `motos`, `aparcabicis`, `bizi`, `bus`, `tranvia`, `cercanias`, `taxis` y `farmacias`.

El mapa y «Más» no se pueden apagar. El número de compilación se ve al final de «Más» y es el de la [versión publicada](https://github.com/TechECS/zaramapa-app/releases/tag/pruebas): para avisar de un APK, se pone su número en `version.recomendada` cuando ya está publicado.

## Cómo lo aplica la app

- **Cuándo la lee:** al abrirse, al volver a primer plano y mientras está a la vista, como mucho una vez cada 5 minutos.
- **Cuándo se nota:** todo se aplica al recibirlo. `capas.alAbrir`, solo si desde que se abrió la app no se ha tocado ninguna capa, para no cambiarle el mapa a quien lo está usando. Al abrir se esperan hasta 2 segundos a la configuración nueva antes de encender las capas; si tarda más, se cambian al llegar.
- **Lo que elige cada persona manda:** en cuanto enciende o apaga una capa, la app recuerda las suyas y deja de usar `capas.alAbrir`. Las que enseña una infografía no se recuerdan, y las de «Explorar Zaragoza» hay que volver a encenderlas al abrir.
- **Si no hay conexión o el archivo tiene un error,** se usa la última configuración buena, que se guarda en el teléfono. Hasta recibir la primera, la incluida al compilar, que es el mismo archivo.
- **Entre versiones:** lo que falta en el archivo sale de la incluida al compilar, y lo que la app no conoce se ignora. Un valor nuevo no rompe las apps antiguas, pero solo lo aplican las que ya lo llevan programado.

## Añadir un valor

1. Añádelo a `Configuracion` y a `leerConfiguracion`, en `src/dominio/configuracion.ts`, con sus límites.
2. Ponlo en los dos archivos de `configuracion/` con el comportamiento actual como valor inicial.
3. Úsalo con `configuracion.leer()` o, en una pantalla, con `useConfiguracion()`.
4. Añade su test y su fila en la tabla de arriba.

No cambies el significado, el tipo ni el nombre de un valor publicado: las apps ya instaladas lo seguirían leyendo como antes, y una que lo rechace descarta el archivo entero. Tampoco muevas los archivos: su dirección va dentro de cada app.

## Qué no va aquí

El archivo es público: nada de claves, datos personales ni contenido sin publicar. Las funciones nuevas, los permisos y el icono siguen necesitando una versión nueva.

## Leerla desde otra herramienta

Otra herramienta puede leer las mismas direcciones: son públicas, no piden clave y devuelven el JSON como `text/plain`. Si más adelante una herramienta tiene que editar los valores, bastará con que abra un PR que cambie el archivo: la app no necesita ningún cambio.
