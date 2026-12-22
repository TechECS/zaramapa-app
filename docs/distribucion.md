# Distribución

Decisión de TechECS, 22 de diciembre de 2026.

|             | Ahora                                 | Más adelante                         |
| ----------- | ------------------------------------- | ------------------------------------ |
| **Android** | APK descargable de GitHub (0 €)       | Google Play                          |
| **iPhone**  | La web en la pantalla de inicio (0 €) | App Store: no previsto, pero posible |

La App Store no está en los planes, pero la posibilidad se deja abierta: el código sirve para los dos sistemas y no se añade nada que solo funcione en Android sin su alternativa. Si algún día se hace, harán falta la cuenta de Apple (99 USD al año, con [exención](https://developer.apple.com/support/fee-waiver) para ONG, centros educativos y administraciones), la firma, copiar la letra del mapa en el proyecto de iOS y probarlo en un iPhone.

## Android: APK en GitHub

1. Abre en el teléfono [zaramapa-pruebas.apk](https://github.com/TechECS/zaramapa-app/releases/download/pruebas/zaramapa-pruebas.apk).
2. Android pedirá permiso para instalar aplicaciones de esa fuente. Acéptalo e instala.
3. Para actualizar, descarga el archivo otra vez e instálalo encima.

Necesita Android 7 o posterior. Se instala como «ZaraMapa Pruebas».

**A tener en cuenta:** Google exigirá que los desarrolladores se verifiquen, y lo [extenderá a todo el mundo desde enero de 2027](https://www.heise.de/en/news/Starting-January-2027-Google-expands-Android-developer-verification-worldwide-11534186.html). Instalar el APK de alguien sin verificar será posible, pero con [más pasos y un día de espera](https://android-developers.googleblog.com/2026/03/android-developer-verification.html).

## iPhone: la web en la pantalla de inicio

1. Abre [www.zaramapa.es](https://www.zaramapa.es) en Safari.
2. Toca «Compartir» y después «Añadir a pantalla de inicio».

La web ya declara lo necesario: nombre, icono y apertura a pantalla completa, sin la barra de Safari. Necesita conexión, porque no guarda nada para usarla sin ella. **Falta comprobarlo en un iPhone real.**

Lo que se publica en la web se ve al momento, sin instalar nada.

## Google Play, más adelante

Lo que hará falta:

- [ ] Cuenta de desarrollador: 25 USD, una sola vez.
- [ ] Clave de firma propia, guardada en los secretos de GitHub y con copia fuera. Si se pierde, puede impedir actualizar la app.
- [ ] Workflow que, al avanzar `main`, compile y firme el archivo para la tienda (AAB).
- [ ] Ficha: descripción, capturas, política de privacidad y formulario de seguridad de los datos.
- [ ] Si la cuenta es personal y nueva, [12 probadores durante 14 días](https://support.google.com/googleplay/android-developer/answer/14151465?hl=es) antes de publicar.

El identificador será `es.zaramapa.app`. No se puede cambiar después de publicar.
