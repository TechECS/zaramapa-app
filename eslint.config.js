const { defineConfig } = require("eslint/config");
const expo = require("eslint-config-expo/flat");

// Las dependencias solo apuntan hacia dentro: interfaz y datos conocen el dominio, nunca al revés
const capas = (carpeta, prohibidas) => ({
  files: [`src/${carpeta}/**/*.{ts,tsx}`],
  ignores: ["**/*.test.ts"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: prohibidas.map((p) => ({
          group: [`**/${p}/**`, `**/${p}`],
          message: `«${carpeta}» no puede depender de «${p}».`,
        })),
      },
    ],
  },
});

module.exports = defineConfig([
  ...expo,
  { ignores: ["src/compartido/web/*", "src/marca/iconos.js", "android/*", "ios/*", "dist/*"] },
  capas("dominio", ["aplicacion", "datos", "interfaz", "compartido"]),
  capas("aplicacion", ["datos", "interfaz", "compartido"]),
  capas("datos", ["interfaz"]),
  capas("interfaz", ["datos"]),
]);
