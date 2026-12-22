#!/usr/bin/env bash
# Instala el APK en el Android conectado, recorre las secciones y guarda una captura de cada una en capturas/.
# Falla si la app se cierra o si falta alguna sección.
set -euo pipefail
APK=$1
APP=es.zaramapa.app.pruebas
mkdir -p capturas

capturar() { adb exec-out screencap -p > "capturas/$1.png"; }

# Toca el elemento cuyo texto o nombre accesible es $1
tocar() {
  local limites x1 y1 x2 y2
  adb shell uiautomator dump /sdcard/pantalla.xml > /dev/null
  adb pull -q /sdcard/pantalla.xml capturas/pantalla.xml > /dev/null
  limites=$(python3 - "$1" <<'PY'
import re, sys, xml.etree.ElementTree as ET
for n in ET.parse("capturas/pantalla.xml").iter("node"):
    if sys.argv[1] in (n.get("text"), n.get("content-desc")):
        print(*re.findall(r"\d+", n.get("bounds"))); break
PY
)
  if [ -z "$limites" ]; then echo "::error::No se encuentra «$1» en la pantalla"; capturar "falta"; return 1; fi
  read -r x1 y1 x2 y2 <<< "$limites"
  adb shell input tap $(((x1 + x2) / 2)) $(((y1 + y2) / 2))
}

viva() {
  if ! adb shell pidof "$APP" > /dev/null; then
    echo "::error::La app se ha cerrado"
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
sleep 45; viva; capturar 1-mapa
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
tocar Más; sleep 3; viva; capturar 6-mas
tocar Cerca; sleep 8; adb shell input tap 540 760; sleep 12; viva; capturar 7-ficha

echo "Errores de JavaScript:"
adb logcat -d -s ReactNativeJS:E | tail -20
