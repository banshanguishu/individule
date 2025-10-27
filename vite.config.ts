import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/cmt-[name].js',
        chunkFileNames: 'assets/cmt-[name].js',
        assetFileNames: 'assets/cmt-[name].[ext]'
      },
    },
  },
  define: {
    'process.env.NODE_ENV': '"production"',
  },
})
