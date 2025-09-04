import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  // Nếu deploy ở root domain Firebase (web.app) thì giữ base mặc định là '/'
  // Nếu deploy vào subpath, đổi sang: base: './'
})
