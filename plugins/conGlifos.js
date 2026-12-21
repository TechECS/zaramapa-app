// Copia assets/glifos dentro de la app de Android, donde MapLibre los lee con asset://glifos/…
const { cpSync } = require("node:fs");
const { join } = require("node:path");
const { withDangerousMod } = require("expo/config-plugins");

module.exports = (config) =>
  withDangerousMod(config, [
    "android",
    (cfg) => {
      const { projectRoot, platformProjectRoot } = cfg.modRequest;
      cpSync(
        join(projectRoot, "assets/glifos"),
        join(platformProjectRoot, "app/src/main/assets/glifos"),
        { recursive: true },
      );
      return cfg;
    },
  ]);
