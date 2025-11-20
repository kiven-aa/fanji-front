// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path'; // 需导入 path 模块

export default defineConfig({
  plugins: [vue()],
  // 确保别名配置正确（@ 指向 src）
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src') // 关键：__dirname 是项目根目录，指向 src
    }
  },
  server: {
    port: 5173,
    open: true
  }
});