# Notificaciones

Quien usa la app elige en «Más» qué avisos quiere, y en «Infografías» se le propone activar el suyo. De momento hay uno, **Infografía del mes**, para cuando se publica una nueva con su post y sus capas. Viene desactivado.

Se envían a mano desde GitHub y las entrega Firebase Cloud Messaging, un servicio [gratuito](https://firebase.google.com/pricing) de Google. No hay servidor propio ni lista de usuarios: cada teléfono se apunta a un tema en Firebase.

## Enviar un aviso

1. Abre [Enviar aviso](https://github.com/TechECS/zaramapa-app/actions/workflows/enviar-aviso.yml) y toca «Run workflow».
2. Escribe el título y el texto. Al tocar la notificación se abre la app en la sección del tema: la de «Infografía del mes», en «Infografías».
3. Déjalo **sin** marcar «Enviar de verdad» y ejecútalo: Firebase comprueba el mensaje y no lo entrega.
4. Si sale en verde, repítelo con «Enviar de verdad» marcado.

Un aviso enviado no se puede retirar. Si se manda otro del mismo tema, sustituye al anterior en la pantalla de quien no lo haya abierto. Un teléfono sin conexión lo recibe al volver, si no ha pasado una semana.

## Preparar Firebase (una sola vez)

Se puede hacer desde el navegador del móvil, mejor con «Sitio de ordenador» activado.

1. En la [consola de Firebase](https://console.firebase.google.com/), crea un proyecto. **Google Analytics no hace falta:** desactívalo.
2. Añade una app de **Android** con el nombre de paquete `es.zaramapa.app.pruebas` y descarga `google-services.json`. Los pasos siguientes que propone la consola ya están hechos: sáltalos.
3. En Configuración del proyecto → **Cuentas de servicio**, toca «Generar nueva clave privada». Se descarga otro archivo JSON.
4. En los [secretos del repositorio](https://github.com/TechECS/zaramapa-app/settings/secrets/actions), crea estos dos y pega en cada uno el contenido entero de su archivo:

   | Nombre                     | Archivo                                   |
   | -------------------------- | ----------------------------------------- |
   | `GOOGLE_SERVICES_JSON`     | `google-services.json`                    |
   | `FIREBASE_CUENTA_SERVICIO` | La clave privada de la cuenta de servicio |

5. Borra del teléfono la clave privada. **Permite enviar avisos en nombre de ZaraMapa:** no se comparte, ni se sube al repositorio, ni se pega en un chat. Si se pierde o se filtra, se anula en Google Cloud y se genera otra.
6. Vuelve a compilar el APK de pruebas e instálalo. Las notificaciones aparecen en «Más».

Sin el primer secreto, la app se compila y funciona, pero no ofrece notificaciones.

## Añadir otro tipo de aviso

1. Añade el tema a `src/dominio/temas.json`. Su `clave` no se cambia después: es a lo que están apuntados los teléfonos. `seccion` es la pestaña que se abre al tocar la notificación.
2. Añade la misma clave a las opciones de `.github/workflows/enviar-aviso.yml`. Un test comprueba que coinciden.

La pantalla «Más», el canal de Android y el envío lo recogen solos. Quien tenga una versión anterior de la app no lo verá hasta actualizar.

## Cómo está hecho

| Pieza                                    | Qué hace                                                   |
| ---------------------------------------- | ---------------------------------------------------------- |
| `src/dominio/temas.json`                 | La lista de avisos, común a la app y al envío              |
| `src/aplicacion/gestorNotificaciones.ts` | Qué avisos ha elegido cada persona                         |
| `src/datos/notificacionesFirebase.ts`    | Permiso, canales y temas de Firebase                       |
| `scripts/notificaciones/enviar.mjs`      | Comprueba y envía el mensaje. Otro workflow puede llamarlo |

Cada entorno tiene sus temas (`pruebas-…`), así que un aviso de pruebas no llegará a la app definitiva.
