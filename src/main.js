import { createApp } from 'vue';
import { createPinia } from 'pinia'; // Pinia 状态管理
import ElementPlus from 'element-plus'; // Element Plus UI 库
import 'element-plus/dist/index.css'; // Element Plus 样式
import * as ElementPlusIconsVue from '@element-plus/icons-vue'; // 图标库
import router from './router'; // 路由
import App from './App.vue';

// 创建 Vue 实例
const app = createApp(App);

// 注册 Pinia
app.use(createPinia());

// 注册路由
app.use(router);

// 注册 Element Plus 及图标
app.use(ElementPlus);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 挂载到页面
app.mount('#app');
