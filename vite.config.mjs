import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    // الواجهة بتبعت على /api و Vite بيحوّلها للباك المحلي، فما في مشكلة CORS
    proxy: {
      "/api": { target: "http://127.0.0.1:3000", changeOrigin: true, rewrite: (path) => path.replace(/^\/api/, "") },
    },
    strictPort: true,
    allowedHosts: ["single-page-app-13409da92b6413f0.v0.build"],
  },
});
