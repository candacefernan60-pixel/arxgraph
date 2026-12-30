import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],   server: {
    proxy: {
      '/api': {
        target: 'http://5.56.132.43:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // اضافه کردن هدرهای لازم برای پروکسی
            proxyReq.setHeader('Origin', 'http://5.56.132.43:8000');
          });
        }
      }
    }
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  }
})

