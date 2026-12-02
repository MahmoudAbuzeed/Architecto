import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        // manualChunks conflicts with the SSR build (node_modules are external
        // there) — only chunk the client bundle. SSR build = entry-ssg.tsx,
        // used by scripts/prerender-topics.mjs for the /topics SEO pages.
        manualChunks: isSsrBuild
          ? undefined
          : {
              'editor': ['@monaco-editor/react', 'monaco-editor'],
              'diagrams': ['mermaid'],
              'whiteboard': ['@excalidraw/excalidraw'],
              'reactflow': ['@xyflow/react'],
            },
      },
    },
    chunkSizeWarningLimit: 500,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      // A local Lamma backend for the /admin/lamma pages (VITE_LAMMA_API_URL unset).
      '/lamma-api': {
        target: process.env.LAMMA_API_PROXY ?? 'http://127.0.0.1:3100',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/lamma-api/, '/api'),
      },
    },
  },
}))
