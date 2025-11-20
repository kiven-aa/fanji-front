import axios from 'axios';
import { ElMessage } from 'element-plus'; //  Element Plus 消息提示
import { useUserStore } from '@/stores/user.js';

// 创建 Axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // 后端接口基础路径（从环境变量读取）
  timeout: 5000, // 请求超时时间
  withCredentials: true
});

// 请求拦截器：添加 Token（登录后获取）
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers['Authorization'] = `Bearer${userStore.token}`; // JWT Token 格式
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器：统一处理响应结果（对接后端 Result 格式）
service.interceptors.response.use(
  (response) => {
    const res = response.data;
    // 后端返回 code 不是 200 则视为失败
    if (res.code !== 200) {
      ElMessage.error(res.msg || '请求失败');
      return Promise.reject(res);
    }
    return res; // 成功则返回数据
  },
  (error) => {
    ElMessage.error(error.message || '网络错误');
    return Promise.reject(error);
  }
);

export default service;