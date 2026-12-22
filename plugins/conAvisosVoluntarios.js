// Firebase crea un identificador del teléfono al arrancar. Con esto no lo hace hasta que alguien activa un aviso.
const { AndroidConfig, withAndroidManifest } = require("expo/config-plugins");

module.exports = (config) =>
  withAndroidManifest(config, (cfg) => {
    const aplicacion = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(
      aplicacion,
      "firebase_messaging_auto_init_enabled",
      "false",
    );
    return cfg;
  });
