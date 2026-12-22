import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ExpoConfig } from "expo/config";
import { version } from "./package.json";

const TOKENS = readFileSync(join(__dirname, "src/marca/tokens.css"), "utf8");
function color(nombre: string): string {
  const valor = new RegExp(`--zm-${nombre}:\\s*(#[0-9A-Fa-f]{6})`).exec(TOKENS)?.[1];
  if (!valor) throw new Error(`tokens.css no define --zm-${nombre}`);
  return valor;
}

const ENTORNOS = {
  pruebas: { nombre: "ZaraMapa Pruebas", id: "es.zaramapa.app.pruebas", fondo: color("amarillo") },
  produccion: { nombre: "ZaraMapa", id: "es.zaramapa.app", fondo: color("marino") },
} as const;

const entorno = process.env.APP_ENTORNO === "produccion" ? "produccion" : "pruebas";
const { nombre, id, fondo } = ENTORNOS[entorno];
// Datos del proyecto de Firebase. No está en el repositorio: sin él, la app funciona pero no recibe avisos
const firebase = process.env.GOOGLE_SERVICES_FILE || undefined;
const numeroDeCompilacion = Number(process.env.APP_COMPILACION ?? 1);

const config: ExpoConfig = {
  name: nombre,
  slug: "zaramapa",
  scheme: id,
  version,
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: `./assets/marca/icono-${entorno}.png`,
  backgroundColor: color("crema"),
  platforms: ["android", "ios"],
  android: {
    package: id,
    versionCode: numeroDeCompilacion,
    googleServicesFile: firebase,
    adaptiveIcon: {
      foregroundImage: `./assets/marca/adaptable-${entorno}.png`,
      backgroundColor: fondo,
    },
    // La app solo usa la ubicación mientras está abierta
    blockedPermissions: [
      "android.permission.ACCESS_BACKGROUND_LOCATION",
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ],
  },
  ios: {
    bundleIdentifier: id,
    buildNumber: String(numeroDeCompilacion),
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  plugins: [
    "@maplibre/maplibre-react-native",
    "expo-font",
    "./plugins/conGlifos",
    "./plugins/conAvisosVoluntarios",
    ["expo-notifications", { icon: "./assets/marca/notificacion.png", color: color("naranja") }],
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "ZaraMapa usa tu ubicación para centrar el mapa y enseñarte lo que tienes cerca. No sale del teléfono.",
      },
    ],
    [
      "expo-splash-screen",
      {
        image: `./assets/marca/adaptable-${entorno}.png`,
        imageWidth: 280,
        backgroundColor: fondo,
      },
    ],
    // Comprime las bibliotecas nativas: el APK que se descarga ocupa bastante menos
    ["expo-build-properties", { android: { useLegacyPackaging: true } }],
  ],
  extra: { entorno, notificaciones: !!firebase },
};

export default config;
