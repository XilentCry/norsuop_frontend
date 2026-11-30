import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { fileURLToPath } from "url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, rootDir, "");
  const frontendHost = env.CLOUDFLARE_FRONTEND_HOST;
  const allowedHosts = frontendHost ? [frontendHost] : [];
  const backendTarget = env.VITE_DEV_BACKEND_URL || "http://127.0.0.1:8000";
  const proxyApi = { target: backendTarget, changeOrigin: true, secure: false };
  const proxyAuthMutation = {
    ...proxyApi,
    // Browser navigations must stay in the SPA. Only auth form submissions
    // are forwarded to Laravel; otherwise Laravel returns an Inertia page
    // whose assets point at the backend origin and trigger CORS failures.
    bypass: (request: { method?: string; url?: string }) =>
      request.method === "GET" ? request.url : undefined,
  };

  return {
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "./src"),
      },
    },
    plugins: [react(), tailwindcss()],
    server: {
      // Set CLOUDFLARE_FRONTEND_HOST to the current Quick Tunnel hostname.
      allowedHosts,
      // Keep browser requests same-origin so Sanctum cookies and CSRF tokens
      // belong to the frontend tunnel origin. Vite forwards them to Laravel.
      proxy: {
        "/api": proxyApi,
        "/sanctum": proxyApi,
        "/login": proxyAuthMutation,
        "/logout": proxyAuthMutation,
        "/forgot-password": proxyAuthMutation,
        "/reset-password": proxyAuthMutation,
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      pool: "threads",
      exclude: ["**/node_modules/**", "**/dist/**", "**/e2e/**"],
    },
  };
});
