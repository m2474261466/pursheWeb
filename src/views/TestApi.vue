<template>
  <div class="test-api-page">
    <div class="container">
      <h1>API 接口测试</h1>
      
      <div class="test-section">
        <h2>公告接口测试</h2>
        <el-button @click="testAnnouncements" :loading="loading">测试公告接口</el-button>
        <div v-if="announcements.length > 0" class="result">
          <h3>公告列表：</h3>
          <ul>
            <li v-for="item in announcements" :key="item.id">
              {{ item.title }} - {{ item.content }}
            </li>
          </ul>
        </div>
      </div>
      
      <div class="test-section">
        <h2>商品接口测试</h2>
        <el-button @click="testProducts" :loading="loading">测试商品接口</el-button>
        <div v-if="products.length > 0" class="result">
          <h3>商品列表：</h3>
          <ul>
            <li v-for="item in products" :key="item.id">
              {{ item.name }} - ¥{{ item.price }}
            </li>
          </ul>
        </div>
      </div>
      
      <div class="test-section">
        <h2>登录接口测试</h2>
        <el-form :model="loginForm" label-width="80px">
          <el-form-item label="手机号">
            <el-input v-model="loginForm.phone" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="loginForm.password" type="password" placeholder="请输入密码" />
          </el-form-item>
          <el-form-item>
            <el-button @click="testLogin" :loading="loading">测试登录</el-button>
          </el-form-item>
        </el-form>
        <div v-if="loginResult" class="result">
          <h3>登录结果：</h3>
          <pre>{{ JSON.stringify(loginResult, null, 2) }}</pre>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { publicGet, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const announcements = ref<any[]>([])
const products = ref<any[]>([])
const loginResult = ref<any>(null)

const loginForm = ref({
  phone: '13800138000',
  password: '123456'
})

const testAnnouncements = async () => {
  try {
    loading.value = true
    const response = await publicGet(API_ROUTES.ANNOUNCEMENTS, {
      pageSize: 5,
      pageIndex: 1
    })
    
    if (response.code === 200) {
      announcements.value = response.data || []
      ElMessage.success('公告接口测试成功')
    } else {
      ElMessage.error(response.message || '公告接口测试失败')
    }
  } catch (error) {
    console.error('公告接口测试失败:', error)
    ElMessage.error('公告接口测试失败')
  } finally {
    loading.value = false
  }
}

const testProducts = async () => {
  try {
    loading.value = true
    const response = await publicGet(API_ROUTES.PRODUCTS, {
      pageSize: 5,
      pageIndex: 1
    })
    
    if (response.code === 200) {
      products.value = response.data?.list || []
      ElMessage.success('商品接口测试成功')
    } else {
      ElMessage.error(response.message || '商品接口测试失败')
    }
  } catch (error) {
    console.error('商品接口测试失败:', error)
    ElMessage.error('商品接口测试失败')
  } finally {
    loading.value = false
  }
}

const testLogin = async () => {
  try {
    loading.value = true
    const response = await post(API_ROUTES.LOGIN, loginForm.value)
    
    loginResult.value = response
    if (response.code === 200) {
      ElMessage.success('登录接口测试成功')
    } else {
      ElMessage.error(response.message || '登录接口测试失败')
    }
  } catch (error: any) {
    console.error('登录接口测试失败:', error)
    ElMessage.error('登录接口测试失败')
    loginResult.value = { error: error.message }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.test-api-page {
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
}

.container h1 {
  text-align: center;
  margin-bottom: 40px;
  color: #333;
}

.test-section {
  margin-bottom: 40px;
  padding: 20px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  background: #f8f9fa;
}

.test-section h2 {
  margin: 0 0 16px 0;
  color: #333;
}

.result {
  margin-top: 20px;
  padding: 16px;
  background: white;
  border-radius: 4px;
  border: 1px solid #dee2e6;
}

.result h3 {
  margin: 0 0 12px 0;
  color: #333;
}

.result ul {
  margin: 0;
  padding-left: 20px;
}

.result li {
  margin-bottom: 8px;
  color: #666;
}

.result pre {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 4px;
  overflow-x: auto;
  font-size: 12px;
  color: #333;
}
</style> 