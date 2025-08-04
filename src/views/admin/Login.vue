<template>
  <div class="admin-login-page">
    <div class="login-container">
      <div class="login-header">
        <img src="@/assets/logo.svg" alt="Logo" class="logo" />
        <h1>管理员登录</h1>
        <p>请输入您的管理员账户信息</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            size="large"
            prefix-icon="User"
            clearable
          />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            prefix-icon="Lock"
            show-password
            clearable
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <el-form-item prop="captcha">
          <div class="captcha-container">
            <el-input
              v-model="loginForm.captcha"
              placeholder="请输入验证码"
              size="large"
              prefix-icon="Key"
              clearable
              @keyup.enter="handleLogin"
            />
            <div class="captcha-image" @click="refreshCaptcha">
              <img :src="captchaUrl" alt="验证码" />
              <div class="captcha-overlay">
                <el-icon><Refresh /></el-icon>
              </div>
            </div>
          </div>
        </el-form-item>

        <el-form-item>
          <div class="login-options">
            <el-checkbox v-model="loginForm.rememberMe">
              记住密码
            </el-checkbox>
            <el-link type="primary" @click="forgotPassword">
              忘记密码？
            </el-link>
          </div>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="login-button"
            :loading="loading"
            @click="handleLogin"
          >
            {{ loading ? '登录中...' : '登录' }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="login-footer">
        <p>还没有管理员账户？请联系系统管理员</p>
        <el-link type="primary" @click="goToUserLogin">
          返回用户登录
        </el-link>
      </div>
    </div>

    <!-- 忘记密码弹窗 -->
    <el-dialog
      v-model="showForgotDialog"
      title="忘记密码"
      width="400px"
      class="forgot-dialog"
    >
      <div class="forgot-content">
        <p>请联系系统管理员重置密码</p>
        <div class="contact-info">
          <p><strong>管理员联系方式：</strong></p>
          <p>电话：400-123-4567</p>
          <p>邮箱：admin@example.com</p>
          <p>微信：admin_service</p>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showForgotDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 管理员登录页面
 * 提供管理员账户登录功能
 */

import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage } from 'element-plus'
import { User, Lock, Key, Refresh } from '@element-plus/icons-vue'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const loginFormRef = ref()
const captchaUrl = ref('')
const showForgotDialog = ref(false)

// 登录表单
const loginForm = reactive({
  username: '',
  password: '',
  captcha: '',
  rememberMe: false
})

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在3-20个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20个字符', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码为4位字符', trigger: 'blur' }
  ]
}

// 方法
const loadCaptcha = async () => {
  try {
    // 这里应该调用后端接口获取验证码
    // 暂时使用模拟的验证码URL
    captchaUrl.value = `data:image/svg+xml;base64,${btoa(`
      <svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
        <rect width="120" height="40" fill="#f0f0f0"/>
        <text x="60" y="25" font-family="Arial" font-size="16" text-anchor="middle" fill="#333">
          ${Math.random().toString(36).substr(2, 4).toUpperCase()}
        </text>
      </svg>
    `)}`
  } catch (error) {
    console.error('加载验证码失败:', error)
    ElMessage.error('加载验证码失败')
  }
}

const refreshCaptcha = () => {
  loadCaptcha()
  loginForm.captcha = ''
}

const handleLogin = async () => {
  try {
    await loginFormRef.value.validate()
    
    loading.value = true
    
    const response = await post(API_ROUTES.LOGIN, {
      username: loginForm.username,
      password: loginForm.password,
      captcha: loginForm.captcha,
      isAdmin: true
    })
    
    if (response.code === 200) {
      // 保存登录信息
      const { token, refreshToken, userInfo } = response.data
      
      // 存储到用户状态
      userStore.setUserToken(token)
      userStore.setUserRefreshToken(refreshToken)
      userStore.setUserInfo(userInfo)
      
      // 记住密码
      if (loginForm.rememberMe) {
        localStorage.setItem('admin_username', loginForm.username)
        localStorage.setItem('admin_remember', 'true')
      } else {
        localStorage.removeItem('admin_username')
        localStorage.removeItem('admin_remember')
      }
      
      ElMessage.success('登录成功')
      
      // 跳转到管理员首页
      router.push('/admin/dashboard')
    } else {
      ElMessage.error(response.message || '登录失败')
      refreshCaptcha()
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败')
    refreshCaptcha()
  } finally {
    loading.value = false
  }
}

const forgotPassword = () => {
  showForgotDialog.value = true
}

const goToUserLogin = () => {
  router.push('/login')
}

// 生命周期
onMounted(() => {
  // 加载验证码
  loadCaptcha()
  
  // 检查是否有记住的用户名
  const remembered = localStorage.getItem('admin_remember')
  if (remembered === 'true') {
    const savedUsername = localStorage.getItem('admin_username')
    if (savedUsername) {
      loginForm.username = savedUsername
      loginForm.rememberMe = true
    }
  }
})
</script>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
}

.login-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.login-header p {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.login-form {
  margin-bottom: 24px;
}

.captcha-container {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-container .el-input {
  flex: 1;
}

.captcha-image {
  position: relative;
  width: 120px;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.3s ease;
}

.captcha-image:hover {
  border-color: #409eff;
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.captcha-image:hover .captcha-overlay {
  opacity: 1;
}

.captcha-overlay .el-icon {
  color: white;
  font-size: 16px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
}

.login-footer {
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #f0f0f0;
}

.login-footer p {
  font-size: 14px;
  color: #666;
  margin: 0 0 12px 0;
}

/* 忘记密码弹窗样式 */
.forgot-dialog {
  border-radius: 12px;
}

.forgot-content {
  text-align: center;
}

.forgot-content p {
  font-size: 14px;
  color: #666;
  margin: 0 0 16px 0;
}

.contact-info {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  margin-top: 16px;
}

.contact-info p {
  font-size: 13px;
  color: #666;
  margin: 0 0 4px 0;
}

.contact-info p:last-child {
  margin-bottom: 0;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    padding: 24px;
  }
  
  .login-header h1 {
    font-size: 24px;
  }
  
  .captcha-container {
    flex-direction: column;
    gap: 8px;
  }
  
  .captcha-image {
    width: 100%;
    height: 44px;
  }
  
  .login-options {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
  }
}
</style> 