import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

declare const URL: {
  new (url: string, base?: string): { pathname: string };
};

const metaUrl = (import.meta as unknown as { url: string }).url;
const srcPath = decodeURIComponent(new URL("./src", metaUrl).pathname).replace(
  /^\/([A-Za-z]:)/,
  "$1"
);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    plugins: [react(), tailwindcss()],
    base: env.VITE_BASE_PATH || "/",
    resolve: {
      alias: {
        "@": srcPath,
      },
    },
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: {
            "vendor-react": ["react", "react-dom", "react-router"],
            "vendor-three": ["three"],
            "vendor-r3f": ["@react-three/fiber", "@react-three/drei"],
            "vendor-motion": ["motion"],
            "vendor-gsap": ["gsap", "@gsap/react"],
            "vendor-radix": ["@radix-ui/react-dialog"],
          },
        },
      },
    },
  };
});
