import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // Same address for web and API, as in production, so no CORS setup is needed.
    proxy: { "/api": "http://127.0.0.1:3001" },
  },
});
