import type { ExpoConfig } from "expo/config";
import { version } from "./package.json";

const MARINO = "#1D233D";
const AMARILLO = "#F7C06D";

const ENTORNOS = {
  pruebas: { nombre: "ZaraMapa Pruebas", id: "es.zaramapa.app.pruebas", fondo: AMARILLO },
  produccion: { nombre: "ZaraMapa", id: "es.zaramapa.app", fondo: MARINO },
} as const;

const entorno = process.env.APP_ENTORNO === "produccion" ? "produccion" : "pruebas";
const { nombre, id, fondo } = ENTORNOS[entorno];
const numeroDeCompilacion = Number(process.env.APP_COMPILACION ?? 1);

const config: ExpoConfig = {
  name: nombre,
  slug: "zaramapa",
  scheme: id,
  version,
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: `./assets/marca/icono-${entorno}.png`,
  backgroundColor: "#FCF7F2",
  platforms: ["android", "ios"],
  android: {
    package: id,
    versionCode: numeroDeCompilacion,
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
  extra: { entorno },
};

export default config;
