import { defineStore } from 'pinia';
import { login as userLogin, register as userRegister, getUserInfo } from '@/api/user'; // 后续创建的接口

// 定义并导出用户状态
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || '', // Token（持久化到本地存储）
    userInfo: JSON.parse(localStorage.getItem('userInfo')) || null // 用户信息
  }),
  actions: {
    // 登录操作
    async login(username, password) {
      const res = await userLogin(username, password);
      console.log(res);
      this.token = res.data.token || ''; // 后续后端需返回 Token，当前可先存用户信息
      this.userName = res.data.userName;
      // 持久化到本地存储（防止页面刷新丢失）
      localStorage.setItem('token', this.token);
      localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
    },
    // 注册操作
    async register(userForm) {
      await userRegister(userForm);
    },
    // 退出登录
    logout() {
      this.token = '';
      this.userInfo = null;
      localStorage.clear(); // 清除本地存储
    },
    // 获取用户信息（页面刷新后重新获取）
    async fetchUserInfo() {
      if (!this.token) return;
      try {
        const res = await getUserInfo(this.userName);
        this.userInfo = res.data;
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
      } catch (error) {
        this.logout(); // 获取失败则退出登录
      }
    }
  }
});