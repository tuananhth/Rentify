import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("@fullcalendar")) return "fullcalendar";
          if (id.includes("leaflet")) return "leaflet";
          if (id.includes("react-router") || id.includes("react-dom")) return "react-vendor";
        },
      },
    },
  },
});
