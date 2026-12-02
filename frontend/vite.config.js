import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // OneDrive/synced folders: polling avoids stuck file watchers
    watch: { usePolling: true, interval: 1000 },
    proxy: {
      // Match /api/... only. A bare "/api" prefix also swallows /api.js.
      "/api/": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    entries: ["main.jsx"],
  },
});
