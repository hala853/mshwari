import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// الباك إند يعمل على 3000، لذلك الواجهة على 5173.
// في التطوير: الواجهة تنادي /api/... والـ proxy يحوّلها إلى الباك ويشيل /api (لا حاجة لـ CORS).
const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: BACKEND_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
