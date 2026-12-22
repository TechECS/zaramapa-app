#!/usr/bin/env bash
# Prueba temporal: qué capas salen al abrir la 28, en limpio y encima de la 23.
set -uo pipefail
APP=es.zaramapa.app.pruebas
mkdir -p capturas
estado() {
  adb exec-out screencap -p > "capturas/$1.png"
  adb shell uiautomator dump /sdcard/p.xml > /dev/null 2>&1 && adb pull -q /sdcard/p.xml "capturas/$1.xml" > /dev/null
  echo "== $1: $(grep -oE '(text|content-desc)="[^"]+"' "capturas/$1.xml" | tr '\n' ' ' | cut -c1-600)"
}
tocar() {
  python3 - "$1" > /tmp/xy <<'PY'
import re,subprocess,sys,xml.etree.ElementTree as ET
subprocess.run("adb shell uiautomator dump /sdcard/p.xml && adb pull -q /sdcard/p.xml /tmp/p.xml",shell=True,stdout=2)
for n in ET.parse("/tmp/p.xml").iter("node"):
    if sys.argv[1] in (n.get("text"),n.get("content-desc")):
        a=list(map(int,re.findall(r"\d+",n.get("bounds")))); print((a[0]+a[2])//2,(a[1]+a[3])//2); break
PY
  echo "tocar $1: $(cat /tmp/xy)"; [ -s /tmp/xy ] && adb shell input tap $(cat /tmp/xy)
}
abrir() { adb shell monkey -p $APP -c android.intent.category.LAUNCHER 1 > /dev/null; }
cerrar() { sleep 2; adb shell am force-stop $APP; sleep 2; }
adb shell settings put global hide_error_dialogs 1

adb install 28/zaramapa-pruebas.apk
abrir; sleep 6; estado a1-limpia-6s; sleep 6; estado a2-limpia-12s; sleep 25; estado a3-limpia-40s
cerrar; abrir; sleep 25; estado a4-limpia-segunda

adb uninstall $APP; adb install 23/zaramapa-pruebas.apk
abrir; sleep 40; estado b1-la23-primera
tocar Capas; sleep 3; tocar "Quitar todas las capas"; sleep 3; tocar Cerrar; cerrar
abrir; sleep 25; estado b2-la23-tras-quitar-todas
tocar Capas; sleep 3; tocar Bizi; sleep 3; tocar Cerrar; cerrar
abrir; sleep 25; estado b3-la23-tras-elegir-bizi; cerrar
adb install -r 28/zaramapa-pruebas.apk
abrir; sleep 6; estado c1-28-encima-6s; sleep 34; estado c2-28-encima-40s
cerrar; abrir; sleep 25; estado c3-28-encima-segunda
exit 0
