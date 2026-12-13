import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  // Solo en desarrollo: permite abrir `next dev` desde un celular en la red de casa
  // (http://192.168.x.x:3000) para probar en el teléfono. No afecta a producción.
  allowedDevOrigins: ["192.168.*.*"],
  // El SDK de Firestore (gRPC y archivos .proto) se carga desde node_modules
  serverExternalPackages: ["@google-cloud/firestore", "@google-cloud/storage", "@google/genai"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
