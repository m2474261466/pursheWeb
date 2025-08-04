/**
 * 路由配置
 * 定义应用的所有路由规则和导航守卫
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'

// 路由配置
const routes = [
  // 首页
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页', requiresAuth: false }
  },

  // 用户登录
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '用户登录', requiresAuth: false }
  },

  // 用户注册
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '用户注册', requiresAuth: false }
  },

  // 商品商城
  {
    path: '/shop',
    name: 'Shop',
    component: () => import('@/views/Shop.vue'),
    meta: { title: '商品商城', requiresAuth: false }
  },

  // 商品详情
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('@/views/ProductDetail.vue'),
    meta: { title: '商品详情', requiresAuth: false }
  },

  // 订单确认
  {
    path: '/order/confirm',
    name: 'OrderConfirm',
    component: () => import('@/views/OrderConfirm.vue'),
    meta: { title: '确认订单', requiresAuth: true }
  },

  // 支付页面
  {
    path: '/payment',
    name: 'Payment',
    component: () => import('@/views/Payment.vue'),
    meta: { title: '订单支付', requiresAuth: true }
  },

  // 订单管理
  {
    path: '/orders',
    name: 'Orders',
    component: () => import('@/views/Orders.vue'),
    meta: { title: '我的订单', requiresAuth: true }
  },

  // 个人信息
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { title: '个人信息', requiresAuth: true }
  },

  // 地址管理
  {
    path: '/address',
    name: 'Address',
    component: () => import('@/views/Address.vue'),
    meta: { title: '地址管理', requiresAuth: true }
  },

  // 通知中心
  {
    path: '/notifications',
    name: 'Notifications',
    component: () => import('@/views/Notifications.vue'),
    meta: { title: '通知中心', requiresAuth: true }
  },

  // 用户须知
  {
    path: '/user-guide',
    name: 'UserGuide',
    component: () => import('@/views/UserGuide.vue'),
    meta: { title: '用户须知', requiresAuth: false }
  },

  // 管理员登录
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/Login.vue'),
    meta: { title: '管理员登录', requiresAuth: false }
  },

  // 管理员仪表板
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/Dashboard.vue'),
    meta: { title: '管理员仪表板', requiresAuth: true, requiresAdmin: true }
  },

  // 商品管理
  {
    path: '/product-management',
    name: 'ProductManagement',
    component: () => import('@/views/admin/ProductManagement.vue'),
    meta: { title: '商品管理', requiresAuth: true, requiresAdmin: true }
  },

  // 订单管理
  {
    path: '/order-management',
    name: 'OrderManagement',
    component: () => import('@/views/admin/OrderManagement.vue'),
    meta: { title: '订单管理', requiresAuth: true, requiresAdmin: true }
  },

  // 用户管理
  {
    path: '/user-management',
    name: 'UserManagement',
    component: () => import('@/views/admin/UserManagement.vue'),
    meta: { title: '用户管理', requiresAuth: true, requiresAdmin: true }
  },

  // 邀请码管理
  {
    path: '/invite-code',
    name: 'InviteCodeManagement',
    component: () => import('@/views/admin/InviteCodeManagement.vue'),
    meta: { title: '邀请码管理', requiresAuth: true, requiresAdmin: true }
  },

  // 通知管理
  {
    path: '/notification-management',
    name: 'NotificationManagement',
    component: () => import('@/views/admin/NotificationManagement.vue'),
    meta: { title: '通知管理', requiresAuth: true, requiresAdmin: true }
  },

  // 公告管理
  {
    path: '/announcement-management',
    name: 'AnnouncementManagement',
    component: () => import('@/views/admin/AnnouncementManagement.vue'),
    meta: { title: '公告管理', requiresAuth: true, requiresAdmin: true }
  },

  // 用户须知管理
  {
    path: '/user-guide-management',
    name: 'UserGuideManagement',
    component: () => import('@/views/admin/UserGuideManagement.vue'),
    meta: { title: '用户须知管理', requiresAuth: true, requiresAdmin: true }
  },

  // 分类管理
  {
    path: '/category-management',
    name: 'CategoryManagement',
    component: () => import('@/views/admin/CategoryManagement.vue'),
    meta: { title: '分类管理', requiresAuth: true, requiresAdmin: true }
  },

  // 统计报表
  {
    path: '/statistics',
    name: 'Statistics',
    component: () => import('@/views/admin/Statistics.vue'),
    meta: { title: '统计报表', requiresAuth: true, requiresAdmin: true }
  },

  // 支付配置
  {
    path: '/payment-config',
    name: 'PaymentConfig',
    component: () => import('@/views/admin/PaymentConfig.vue'),
    meta: { title: '支付配置', requiresAuth: true, requiresAdmin: true }
  },

  // API测试页面
  {
    path: '/test-api',
    name: 'TestApi',
    component: () => import('@/views/TestApi.vue'),
    meta: { title: 'API测试', requiresAuth: false }
  },

  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面未找到', requiresAuth: false }
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes
})

  // 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 印刷商城系统` : '印刷商城系统'
  
  // 检查是否需要认证
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    // 未登录，跳转到登录页
    next({
      path: '/login',
      query: { redirect: to.fullPath }
    })
    return
  }
  
  // 检查是否需要管理员权限
  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    // 非管理员，跳转到首页
    next('/')
    return
  }
  
  // 已登录用户访问登录页，跳转到首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    next('/')
    return
  }
  
  // 管理员已登录访问管理员登录页，跳转到管理员仪表板
  if (to.path === '/admin/login' && userStore.isLoggedIn && userStore.isAdmin) {
    next('/admin/dashboard')
    return
  }
  
  // 已登录用户访问首页，根据用户类型跳转
  if (to.path === '/' && userStore.isLoggedIn) {
    if (userStore.isAdmin) {
      next('/admin/dashboard')
    } else {
      next('/shop')
    }
    return
  }
  
  // 默认进入首页，不再强制跳转到登录页
  next()
})

export default router
