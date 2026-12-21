module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/tests/**/*.test.{ts,tsx}"],
  // Las imágenes solo existen a triple tamaño (@3x)
  moduleNameMapper: { "^(.*/assets/marc[a-z]+/[^@]+)\\.png$": "$1@3x.png" },
  setupFiles: ["<rootDir>/tests/preparar.ts"],
};
