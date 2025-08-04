<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <img src="@/assets/logo.svg" alt="Logo" class="logo" />
        <h1>用户登录</h1>
        <p>欢迎使用印刷商城系统</p>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        class="login-form"
        @submit.prevent="handleLogin"
      >
        <el-form-item prop="phone">
          <el-input
            v-model="loginForm.phone"
            placeholder="请输入手机号"
            size="large"
            prefix-icon="Phone"
            clearable
            maxlength="11"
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
        <p>还没有账户？</p>
        <el-button type="text" @click="goToRegister">
          立即注册
        </el-button>
        <el-divider>或</el-divider>
        <el-button type="text" @click="goToAdminLogin">
          管理员登录
        </el-button>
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
        <p>请联系客服重置密码</p>
        <div class="contact-info">
          <p><strong>客服联系方式：</strong></p>
          <p>电话：199 1617 2377</p>
          <p>QQ：1413617</p>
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
 * 用户登录页面
 * 提供用户登录功能
 */

import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import { Phone, Lock, Key, Refresh } from '@element-plus/icons-vue'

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
  phone: '',
  password: '',
  captcha: '',
  rememberMe: false
})

// 表单验证规则
const loginRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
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

// 生成4位大写验证码
function generateCaptchaText() {
  return Math.random().toString(36).substr(2, 4).toUpperCase()
}

function createCaptchaSvg(text: string) {
  return `<svg width="120" height="40" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="40" fill="#f0f0f0"/>
    <text x="60" y="25" font-family="Arial" font-size="16" text-anchor="middle" fill="#333">${text}</text>
  </svg>`
}

function loadCaptcha() {
  try {
    const captchaText = generateCaptchaText()
    // 这里可以将验证码文本保存到某个变量用于后续校验
    captchaUrl.value = 'data:image/svg+xml;base64,' + btoa(createCaptchaSvg(captchaText))
  } catch (error) {
    console.error('加载验证码失败:', error)
    ElMessage.error('加载验证码失败')
  }
}

function refreshCaptcha() {
  loadCaptcha()
  loginForm.captcha = ''
}

/**
 * 处理用户登录
 * 验证表单数据，调用后端登录接口，处理登录结果
 */
const handleLogin = async () => {
  try {
    // 验证表单数据
    await loginFormRef.value.validate()
    
    loading.value = true
    
    // 调用后端登录接口 - 根据接口文档，登录接口为 /index/user
    const result = await userStore.login({
      phone: loginForm.phone,      // 手机号
      password: loginForm.password  // 密码
    })
    
    if (result.success) {
      // 登录成功，处理记住密码功能
      if (loginForm.rememberMe) {
        localStorage.setItem('user_phone', loginForm.phone)
        localStorage.setItem('user_remember', 'true')
      } else {
        localStorage.removeItem('user_phone')
        localStorage.removeItem('user_remember')
      }
      
      // 跳转到首页或重定向页面
      const redirect = router.currentRoute.value.query.redirect as string
      router.push(redirect || '/')
    } else {
      // 登录失败，刷新验证码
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

const goToRegister = () => {
  router.push('/register')
}

const goToAdminLogin = () => {
  router.push('/admin/login')
}

// 生命周期
onMounted(() => {
  // 加载验证码
  loadCaptcha()
  
  // 检查是否记住密码
  const remembered = localStorage.getItem('user_remember')
  if (remembered === 'true') {
    const savedPhone = localStorage.getItem('user_phone')
    if (savedPhone) {
      loginForm.phone = savedPhone
      loginForm.rememberMe = true
    }
  }
})
</script>

<style scoped>
.login-page {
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
  position: relative;
  overflow: hidden;
}

.login-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.logo {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.login-header p {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.login-form {
  margin-bottom: 24px;
}

.login-form .el-form-item {
  margin-bottom: 20px;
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
  width: 120px;
  height: 40px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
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
  transition: opacity 0.3s;
}

.captcha-image:hover .captcha-overlay {
  opacity: 1;
}

.captcha-overlay .el-icon {
  color: #409eff;
  font-size: 16px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.login-button {
  width: 100%;
  height: 48px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  transition: all 0.3s;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
}

.login-footer {
  text-align: center;
  font-size: 14px;
  color: #666;
}

.login-footer p {
  margin: 0 0 12px 0;
}

.login-footer .el-button {
  margin: 0 8px;
}

.forgot-dialog {
  border-radius: 12px;
}

.forgot-content {
  text-align: center;
}

.contact-info {
  margin-top: 16px;
  text-align: left;
  background: #f5f7fa;
  padding: 16px;
  border-radius: 8px;
}

.contact-info p {
  margin: 8px 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-container {
    padding: 24px;
    margin: 20px;
  }
  
  .login-header h1 {
    font-size: 20px;
  }
  
  .captcha-container {
    flex-direction: column;
    gap: 8px;
  }
  
  .captcha-image {
    width: 100%;
    height: 44px;
  }
}
</style> 