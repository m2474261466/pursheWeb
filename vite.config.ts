import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // Element Plus 自动导入
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components({
      resolvers: [ElementPlusResolver()],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/index': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/order': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/product': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/address': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/file': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/announcement': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/Category': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/userguide': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/paymentconfig': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/InviteCode': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/notification': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/PriceCalculation': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      },
      '/Statistics': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
