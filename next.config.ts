import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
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
