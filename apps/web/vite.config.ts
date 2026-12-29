import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { environmentOf } from "../../packages/shared/src/environment.ts";
import root from "../../package.json" with { type: "json" };

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_ENVIRONMENT__: JSON.stringify(environmentOf(process.env)),
    __APP_VERSION__: JSON.stringify(root.version),
    __APP_COMMIT__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? ""),
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // Same address for web and API, as in production, so no CORS setup is needed.
    proxy: { "/api": "http://127.0.0.1:3001" },
  },
});
