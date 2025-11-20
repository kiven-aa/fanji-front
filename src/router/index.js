import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/stores/user.js'; // 后续创建的用户状态

// 导入页面组件（先创建空组件，后续补全）
import Login from '@/views/login/Login.vue';
import Register from '@/views/register/Register.vue';

// 路由规则
const routes = [
  { path: '/', redirect: '/login' }, // 根路径重定向到登录页
  { path: '/login', component: Login, name: 'Login' }, // 登录页
  { path: '/register', component: Register, name: 'Register' }, // 注册页
  { path: '/note', component: () => import('@/views/note/NoteList.vue'), name: 'note' }, //笔记列表页
  { path: '/note/edit/:id?', component: () => import('@/views/note/NoteEdit.vue'), name: 'noteEdit' }  //笔记编辑页
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL), // 路由模式（HTML5 历史模式）
  routes
});

// 路由守卫：未登录用户跳转到登录页
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  // 若路由需要登录，且用户未登录，则跳转到登录页
  if (to.meta.requiresAuth && !userStore.token) {
    next('/login');
  } else {
    next(); // 正常跳转
  }
});

export default router;