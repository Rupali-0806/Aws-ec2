import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// Client-only build configuration (no server imports)
export default defineConfig(({ mode }) => ({
  build: {
    outDir: "dist/spa",
    minify: mode === 'production' ? 'esbuild' : false,
    sourcemap: mode === 'production' ? false : true,
    target: 'es2020',
    rollupOptions: {
      external: ["next/navigation", "next/router", "next/image"],
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu']
        }
      }
    },
  },
  plugins: [
    react({
      // Fix JSX runtime for production builds
      jsxImportSource: "react",
      plugins: [],
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./client"),
      "@shared": path.resolve(__dirname, "./shared"),
    },
  },
  define: {
    "process.env": {},
    global: "globalThis",
  },
  // Ensure proper JSX runtime handling
  esbuild: {
    jsx: "automatic",
    jsxImportSource: "react",
  },
}));