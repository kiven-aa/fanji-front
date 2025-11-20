import request from '@/utils/request.js';

// 用户注册
export function register(userForm) {
  return request({
    url: '/user/register',
    method: 'post',
    data: userForm // 传参：username、password、phone、email 等
  });
}

// 用户登录
export function login(username, password) {
  return request({
    url: '/user/login',
    method: 'get',
    params: { username, password } // 传参：用户名、密码
  });
}

// 根据 ID 查询用户信息
export function getUserInfo(username) {
  return request({
    url: `/user/${username}`,
    method: 'get'
  });
}