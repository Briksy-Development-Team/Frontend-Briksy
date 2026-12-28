import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const adminRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig(({ mode }) => {
  const frontendEnv = loadEnv(mode, fileURLToPath(new URL("..", import.meta.url)), "");
  const backendEnv = loadEnv(mode, fileURLToPath(new URL("../../Backend-Briksy", import.meta.url)), "");
  const googleMapsKey = frontendEnv.VITE_GOOGLE_MAPS_API_KEY || backendEnv.VITE_GOOGLE_MAPS_API_KEY;

  return {
    plugins: [react()],
    root: adminRoot,
    envDir: "..",
    define: googleMapsKey
      ? { "import.meta.env.VITE_GOOGLE_MAPS_API_KEY": JSON.stringify(googleMapsKey) }
      : {},
  base: "/admin/",

  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: [
          "import",
          "global-builtin",
          "if-function",
          "color-functions",
        ],
      },
    },
  },

  build: {
    outDir: "../dist/admin",
    emptyOutDir: false,
    // Keep all admin styles in the entry stylesheet. Hostinger deployments
    // have intermittently omitted the separately emitted Metronic CSS asset,
    // which leaves detail pages without Bootstrap grid/layout rules.
    cssCodeSplit: false,
    target: "esnext",
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            // Charts — only loads when dashboard is visited (lazy)
            if (id.includes("apexcharts") || id.includes("react-apexcharts")) {
              return "charts";
            }
            // ExcelJS — already lazy-loaded via dynamic import()
            if (id.includes("exceljs")) {
              return "exceljs";
            }
            // Data table / export libs
            if (
              id.includes("react-table") ||
              id.includes("xlsx") ||
              id.includes("file-saver")
            ) {
              return "datatable";
            }
            // State management
            if (
              id.includes("@reduxjs") ||
              id.includes("react-redux") ||
              id.includes("react-query")
            ) {
              return "store";
            }
            // Form + validation
            if (id.includes("formik") || id.includes("yup")) {
              return "forms";
            }
            // UI utilities
            if (
              id.includes("react-select") ||
              id.includes("react-topbar") ||
              id.includes("bootstrap")
            ) {
              return "ui";
            }
            // React core
            if (id.includes("react-dom")) return "react-dom";
            if (
              id.includes("react-router-dom") ||
              id.includes("react-router/")
            )
              return "router";
            if (id.includes("/react/")) return "react";

            // Axios + network libs
            if (id.includes("axios") || id.includes("@popperjs")) {
              return "network";
            }
            // i18n / intl / formatting
            if (
              id.includes("@formatjs") ||
              id.includes("intl-") ||
              id.includes("icu-messageformat")
            ) {
              return "i18n";
            }
            // Everything else
            return "vendor-misc";
          }

          // Metronic source splits — more granular to help lazy routing
          if (id.includes("/_metronic/")) {
            // i18n translations are large JSON files
            if (id.includes("/i18n/")) return "metronic-i18n";
            // Partials (widgets) — only needed on dashboard route
            if (id.includes("/partials/")) return "metronic-partials";
            // Layout components — needed on all authenticated pages
            if (id.includes("/layout/")) return "metronic-layout";
            // Everything else in metronic (helpers, assets/ts)
            return "metronic";
          }
        },
      },
    },
  },

    optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "bootstrap",
      "@googlemaps/markerclusterer",
    ],
    },
  };
});
