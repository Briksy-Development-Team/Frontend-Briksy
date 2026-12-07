import { createServer, defineConfig, loadEnv, type ViteDevServer } from "vite";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";

const adminConfigPath = fileURLToPath(
  new URL("../admin/vite.config.ts", import.meta.url),
);

const adminMiddleware = {
  name: "admin-vite-middleware",
  async configureServer(websiteServer: ViteDevServer) {
    const adminServer = await createServer({
      configFile: adminConfigPath,
      server: {
        middlewareMode: true,
        hmr: { server: websiteServer.httpServer ?? undefined },
      },
      appType: "spa",
    });

    websiteServer.middlewares.use((request, response, next) => {
      if (
        request.url === "/admin" ||
        request.url?.startsWith("/admin/") ||
        request.url === "/super-admin" ||
        request.url?.startsWith("/super-admin/")
      ) {
        adminServer.middlewares.handle(request, response, next);
        return;
      }

      next();
    });
  },
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const frontendEnv = loadEnv(mode, fileURLToPath(new URL("..", import.meta.url)), "");
  const backendEnv = loadEnv(mode, fileURLToPath(new URL("../../Backend-Briksy", import.meta.url)), "");
  const googleMapsKey = frontendEnv.VITE_GOOGLE_MAPS_API_KEY || backendEnv.VITE_GOOGLE_MAPS_API_KEY;

  return {
  plugins: [react(), tailwindcss(), svgr(), adminMiddleware],
  envDir: "..",
  define: googleMapsKey
    ? { "import.meta.env.VITE_GOOGLE_MAPS_API_KEY": JSON.stringify(googleMapsKey) }
    : {},
  server: {
    host: true,
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  };
});
