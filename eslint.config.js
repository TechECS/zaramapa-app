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
  {
    // Los tests corren en Node y no lo detectan: en el teléfono, la app se cierra
    files: ["App.tsx", "src/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-properties": [
        "error",
        {
          property: "toSorted",
          message: "El motor de JavaScript de la app (Hermes) no lo tiene: usa [...lista].sort().",
        },
      ],
    },
  },
  capas("dominio", ["aplicacion", "datos", "interfaz", "compartido"]),
  capas("aplicacion", ["datos", "interfaz", "compartido"]),
  capas("datos", ["interfaz"]),
  capas("interfaz", ["datos"]),
]);
