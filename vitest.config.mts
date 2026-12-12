import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Pruebas automatizadas (npm test). Corren sin tocar Google Cloud:
// cartas en memoria, Gemini y voz apagados, y sin proyecto configurado.
// Las pruebas de componentes eligen jsdom con el comentario
// "// @vitest-environment jsdom" al inicio del archivo.
export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true }, // alias "@/..." de tsconfig.json
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    env: {
      CARTAS_ALMACEN: "memoria",
      SANTA_IA: "plantillas",
      SANTA_VOZ: "apagada",
      GOOGLE_CLOUD_PROJECT: "",
      K_SERVICE: "",
    },
    restoreMocks: true,
  },
});
