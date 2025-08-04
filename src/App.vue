<script setup lang="ts">
/**
 * 主应用组件
 * 包含导航栏、侧边栏、主内容区和悬浮客服按钮
 */

import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowDown, Service } from '@element-plus/icons-vue'
import serviceQRImage from '@/assets/QQQR.jpg'

// 路由和状态管理
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 响应式数据
const showServiceQR = ref(false)
const categoryTree = ref([])
const serviceQRCode = ref(serviceQRImage) // 从后端获取客服二维码

// 树形组件配置
const treeProps = {
  children: 'children',
  label: 'name'
}

// 计算属性
const userAvatar = computed(() => {
  // 这里可以根据用户信息返回头像URL
  return ''
})

const showSidebar = computed(() => {
  // 在商品相关页面显示侧边栏
  return route.name === 'products' || route.name === 'product-detail'
})

// 方法
const handleUserCommand = (command: string) => {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'orders':
      router.push('/orders')
      break
    case 'address':
      router.push('/address')
      break
    case 'notifications':
      router.push('/notifications')
      break
    case 'logout':
      handleLogout()
      break
  }
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    userStore.logout()
    router.push('/login')
  } catch {
    // 用户取消
  }
}

const handleCategoryClick = (data: any) => {
  // 处理分类点击事件
  console.log('选择分类:', data)
}

// 生命周期
onMounted(async () => {
  // 初始化用户状态
  await userStore.init()
  
  // 打印调试信息
  console.log('App初始化完成')
  console.log('用户登录状态:', userStore.isLoggedIn)
  console.log('用户信息:', userStore.userInfo)
  console.log('是否为管理员:', userStore.isAdmin)
})
</script>

<template>
  <div id="app">
    <!-- 顶部导航栏 -->
    <el-header class="app-header">
      <div class="header-container">
        <!-- Logo区域 -->
        <div class="logo-section">
          <img src="@/assets/logo.svg" alt="悦迅印务" class="logo" />
          <h1 class="app-title">悦迅印务</h1>
        </div>

        <!-- 导航菜单 -->
        <nav class="nav-menu">
          <router-link to="/" class="nav-item">首页</router-link>
          <router-link v-if="userStore.isLoggedIn" to="/shop" class="nav-item">商品商城</router-link>
          <router-link v-if="userStore.isLoggedIn && !userStore.isAdmin" to="/orders" class="nav-item">我的订单</router-link>
          <router-link v-if="userStore.isLoggedIn && !userStore.isAdmin" to="/address" class="nav-item">地址管理</router-link>
          <router-link to="/user-guide" class="nav-item">用户须知</router-link>
          <!-- 管理员功能 -->
          <router-link v-if="userStore.isAdmin" to="/admin/dashboard" class="nav-item">管理后台</router-link>
        </nav>

        <!-- 用户信息区域 -->
        <div class="user-section">
          <template v-if="userStore.isLoggedIn">
            <el-dropdown @command="handleUserCommand">
              <span class="user-info">
                <el-avatar :size="32" :src="userAvatar">
                  {{ userStore.userInfo?.companyName?.charAt(0) || userStore.userInfo?.phone?.charAt(0) || 'U' }}
                </el-avatar>
                <span class="user-name">{{ userStore.userInfo?.companyName || userStore.userInfo?.phone || '用户' }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                  <el-dropdown-item command="notifications">通知中心</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <template v-else>
            <router-link to="/login" class="login-btn">
              <el-button type="primary">登录/注册</el-button>
            </router-link>
          </template>
        </div>
      </div>
    </el-header>

    <!-- 主内容区域 -->
    <div class="main-container">
      <!-- 侧边栏（仅在商品页面显示） -->
      <el-aside v-if="showSidebar" class="sidebar">
        <div class="sidebar-content">
          <h3 class="sidebar-title">商品分类</h3>
          <el-tree
            :data="categoryTree"
            :props="treeProps"
            @node-click="handleCategoryClick"
            class="category-tree"
          />
        </div>
      </el-aside>

      <!-- 主内容区 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </div>

    <!-- 悬浮客服按钮 -->
    <div class="floating-service" @mouseenter="showServiceQR = true" @mouseleave="showServiceQR = false">
      <el-button
        type="primary"
        :icon="Service"
        circle
        class="service-btn"
        title="点击此处联系客服"
      />
      
      <!-- 客服二维码弹窗 -->
      <div v-if="showServiceQR" class="service-qr-popup">
        <div class="qr-content">
          <h4>联系客服</h4>
          <img :src="serviceQRCode" alt="客服QQ二维码" class="qr-code" />
          <p>扫码添加客服QQ</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 全局样式重置 */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* 应用整体样式 */
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* 顶部导航栏样式 */
.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 60px;
}

.header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Logo区域样式 */
.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  width: 32px;
  height: 32px;
}

.app-title {
  font-size: 20px;
  font-weight: 600;
  margin: 0;
}

/* 导航菜单样式 */
.nav-menu {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: nowrap;
  overflow-x: auto;
}

.nav-item {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 6px;
  transition: all 0.3s ease;
  font-weight: 500;
  white-space: nowrap;
  display: inline-block;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-1px);
}

.nav-item.router-link-active {
  background: rgba(255, 255, 255, 0.2);
}

/* 用户信息区域样式 */
.user-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.3s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.1);
}

.user-name {
  font-weight: 500;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.login-btn {
  text-decoration: none;
}

/* 主容器样式 */
.main-container {
  display: flex;
  margin-top: 60px;
  min-height: calc(100vh - 60px);
}

/* 侧边栏样式 */
.sidebar {
  width: 250px;
  background: #f8f9fa;
  border-right: 1px solid #e9ecef;
  padding: 20px;
}

.sidebar-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.category-tree {
  background: transparent;
}

/* 主内容区样式 */
.main-content {
  flex: 1;
  padding: 20px;
  background: #fff;
}

/* 悬浮客服按钮样式 */
.floating-service {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
}

.service-btn {
  width: 60px;
  height: 60px;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.service-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

/* 客服二维码弹窗样式 */
.service-qr-popup {
  position: absolute;
  bottom: 80px;
  right: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 24px;
  min-width: 320px;
}

.qr-content {
  text-align: center;
}

.qr-content h4 {
  margin: 0 0 20px 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.qr-code {
  width: 133px;
  height: 200px;
  margin: 0 auto 16px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.qr-content p {
  margin: 0;
  font-size: 16px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-container {
    padding: 0 16px;
  }
  
  .nav-menu {
    display: none;
  }
  
  .sidebar {
    width: 200px;
  }
  
  .main-content {
    padding: 16px;
  }
  
  .floating-service {
    bottom: 20px;
    right: 20px;
  }
  
  .service-btn {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
}
</style>
