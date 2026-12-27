#!/usr/bin/env bash
# Instala el APK en el Android conectado, recorre las secciones y guarda una captura de cada una en capturas/.
# Falla si la app se cierra o si falta alguna sección.
set -euo pipefail
APK=$1
APP=es.zaramapa.app.pruebas
mkdir -p capturas

capturar() { adb exec-out screencap -p > "capturas/$1.png"; }

# Centro del elemento cuyo texto o nombre accesible es $1 (admite * como comodín), o nada si no está en la pantalla
buscar() {
  # El volcado falla a veces si la pantalla se está moviendo: cuenta como no encontrado y se reintenta
  adb shell uiautomator dump /sdcard/pantalla.xml > /dev/null || return 0
  adb pull -q /sdcard/pantalla.xml capturas/pantalla.xml > /dev/null || return 0
  python3 - "$1" <<'PY'
import re, sys, xml.etree.ElementTree as ET
from fnmatch import fnmatchcase
for n in ET.parse("capturas/pantalla.xml").iter("node"):
    if any(fnmatchcase(n.get(a) or "", sys.argv[1]) for a in ("text", "content-desc")):
        x1, y1, x2, y2 = map(int, re.findall(r"\d+", n.get("bounds")))
        print((x1 + x2) // 2, (y1 + y2) // 2); break
PY
}

# Cierra el aviso «… isn't responding» de otra app del emulador. Si la bloqueada es esta, lo detecta «viva»
despejar() {
  local centro
  centro=$(buscar Wait)
  # shellcheck disable=SC2086 # son dos números
  if [ -n "$centro" ]; then adb shell input tap $centro; sleep 2; fi
}

# Toca el elemento cuyo texto o nombre accesible es $1. Le da unos segundos para aparecer
tocar() {
  local centro
  for _ in 1 2 3 4; do
    centro=$(buscar "$1")
    # shellcheck disable=SC2086 # son dos números
    if [ -n "$centro" ]; then adb shell input tap $centro; return 0; fi
    despejar; sleep 2
  done
  echo "::error::No se encuentra «$1» en la pantalla"; capturar "falta"; return 1
}

viva() {
  if ! adb shell pidof "$APP" > /dev/null; then
    echo "::error::La app se ha cerrado"
    capturar "falta"
    adb logcat -d -s AndroidRuntime ReactNativeJS DEBUG | tail -60
    return 1
  fi
  if adb logcat -d -s ActivityManager:E | grep "ANR in $APP"; then
    echo "::error::La app se ha quedado bloqueada"
    return 1
  fi
}

trap 'kill "${POSICION:-}" 2> /dev/null || true; adb logcat -d > capturas/registro.txt || true' EXIT

adb install "$APK"
adb shell pm grant "$APP" android.permission.ACCESS_FINE_LOCATION
adb shell pm grant "$APP" android.permission.ACCESS_COARSE_LOCATION
adb shell pm grant "$APP" android.permission.POST_NOTIFICATIONS
# Que un fallo de otra app del emulador no tape la pantalla. Los de esta los detecta «viva»
adb shell settings put global hide_error_dialogs 1
# El emulador no conserva la posición: se le repite durante todo el recorrido
while sleep 3; do adb emu geo fix -0.8773 41.6561 > /dev/null 2>&1 || true; done &
POSICION=$!
adb logcat -c
adb shell monkey -p "$APP" -c android.intent.category.LAUNCHER 1 > /dev/null
sleep 45; viva; despejar; capturar 1-mapa
tocar "Gasolineras: Gasolina 95. Cambiar"; sleep 2; capturar 1b-combustible
tocar Diésel; sleep 4; capturar 1c-diesel
tocar "Leyenda e información"; sleep 3; capturar 1d-leyenda
tocar "Ver en el mapa: más barata"; sleep 8; viva; capturar 1e-mas-barata
tocar Cerrar; sleep 1

tocar Capas; sleep 3; capturar 2-capas
tocar Incidencias; tocar Parkings; tocar Bizi; sleep 3
tocar Cerrar; sleep 1; tocar "Ir a mi ubicación"; sleep 20; viva; capturar 3-mapa-con-capas

tocar Cerca; sleep 25; viva; capturar 4-cerca
tocar Infografías; sleep 5; viva; capturar 5-infografias
tocar Avisarme; sleep 8; viva; capturar 5-infografias-con-aviso
# El post, su visor, sus vídeos y su mapa, si la web de pruebas tiene alguna infografía publicada
adb shell input tap 540 1300; sleep 6; viva; capturar 5-post
if [ -n "$(buscar "Todas las infografías")" ]; then
  adb shell input swipe 540 1700 540 900 600; sleep 2
  tocar Ampliar; sleep 8; viva
  adb shell input tap 540 1000; adb shell input tap 540 1000; sleep 4; viva; capturar 5-visor
  tocar "Cerrar la imagen"; sleep 2
  adb shell input swipe 540 1700 540 700 600; sleep 2
  if [ -n "$(buscar "Ver el vídeo: *")" ]; then
    capturar 5-post-videos
    tocar "Ver el vídeo: *"; sleep 12; viva; capturar 5-video
    tocar "Cerrar el vídeo"; sleep 2
  fi
  tocar "Ver en el mapa"; sleep 20; viva; capturar 5-post-mapa
fi
tocar Alertas; sleep 3; viva; capturar 5b-alertas
# Con el teclado abierto se tiene que seguir viendo lo que se escribe. No se envía nada
adb shell input swipe 540 1800 540 700 600; sleep 2; capturar 5c-alertas-formulario
adb shell input swipe 540 1800 540 700 600; sleep 2
tocar "nombre@medio.es"; sleep 3; viva; capturar 5d-alertas-teclado
adb shell input keyevent KEYCODE_BACK; sleep 2
tocar Más; sleep 3; viva; capturar 6-mas
tocar Cerca; sleep 8; adb shell input tap 540 760; sleep 12; viva; capturar 7-ficha

echo "Errores de JavaScript:"
adb logcat -d -s ReactNativeJS:E | tail -20
