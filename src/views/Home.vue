<template>
  <div class="home-page">
    <!-- 头部横幅 -->
    <div class="hero-section">
      <div class="hero-content">
        <h1>专业的印刷服务提供商</h1>
        <p>为您提供高质量的印刷解决方案，从设计到成品，一站式服务</p>
        <div class="hero-actions">
          <el-button type="primary" size="large" @click="goToShop">
            立即选购
          </el-button>
          <el-button size="large" @click="goToUserGuide">
            了解更多
          </el-button>
        </div>
      </div>
      <div class="hero-image">
        <img src="@/assets/Header/1.jpg" alt="印刷服务" />
      </div>
    </div>

    <!-- 特色服务 -->
    <div class="features-section">
      <div class="container">
        <h2>我们的特色服务</h2>
        <div class="features-grid">
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Document /></el-icon>
            </div>
            <h3>名片印刷</h3>
            <p>高质量名片印刷，多种材质可选，快速交付</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Picture /></el-icon>
            </div>
            <h3>宣传单印刷</h3>
            <p>专业宣传单印刷，色彩鲜艳，效果出众</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Box /></el-icon>
            </div>
            <h3>包装盒定制</h3>
            <p>个性化包装盒定制，提升品牌形象</p>
          </div>
          
          <div class="feature-card">
            <div class="feature-icon">
              <el-icon><Star /></el-icon>
            </div>
            <h3>办公用品</h3>
            <p>各类办公用品印刷，满足企业需求</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 公告展示 -->
    <div class="announcements-section" v-if="announcements.length > 0">
      <div class="container">
        <h2>公告</h2>
        <div class="announcements-list">
          <div
            v-for="announcement in announcements"
            :key="announcement.recordID"
            class="announcement-card"
            @click="viewAnnouncement(announcement)"
          >
            <div class="announcement-header">
              <h3>{{ announcement.title }}</h3>
              <span class="announcement-time">{{ formatDate(announcement.createdDate) }}</span>
            </div>
            <p class="announcement-content">{{ announcement.content }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 公司介绍 -->
    <div class="about-section">
      <div class="container">
        <div class="about-content">
          <div class="about-text">
            <h2>关于我们</h2>
            <p>我们是一家专业的印刷服务提供商，拥有多年的行业经验和先进的生产设备。我们致力于为客户提供高质量的印刷产品和优质的服务体验。</p>
            <p>我们的团队由经验丰富的设计师和技术人员组成，能够为客户提供从设计到印刷的完整解决方案。我们注重每一个细节，确保每一件产品都达到客户的期望。</p>
            <div class="about-stats">
              <div class="stat-item">
                <div class="stat-number">1000+</div>
                <div class="stat-label">服务客户</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">5000+</div>
                <div class="stat-label">完成项目</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">98%</div>
                <div class="stat-label">客户满意度</div>
              </div>
            </div>
          </div>
          <div class="about-image">
            <img src="@/assets/Header/2.png" alt="公司介绍" />
          </div>
        </div>
      </div>
    </div>

    <!-- 联系信息 -->
    <div class="contact-section">
      <div class="container">
        <h2>联系我们</h2>
        <div class="contact-grid">
          <div class="contact-item">
            <el-icon><Phone /></el-icon>
            <h3>电话咨询</h3>
            <p>199 1617 2377</p>
            <p>工作时间：周一至周五 9:00-18:00</p>
          </div>
          
          <div class="contact-item">
            <el-icon><Message /></el-icon>
            <h3>在线客服</h3>
            <p>QQ：1413617</p>
          </div>
          
          <div class="contact-item">
            <el-icon><Location /></el-icon>
            <h3>公司地址</h3>
            <p>北京市朝阳区xxx街道xxx号</p>
            <p>邮编：100000</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 网站备案信息 -->
    <AppFooter />
  </div>
</template>

<script setup lang="ts">
/**
 * 首页组件
 * 展示公司介绍、特色服务、公告等信息
 */

import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { Document, Picture, Box, Star, Phone, Message, Location } from '@element-plus/icons-vue'
import { publicGet } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import AppFooter from '@/components/AppFooter.vue'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 定义公告类型
interface Announcement {
  recordID: string
  title: string
  content: string
  createdDate: string
}

// 响应式数据
const announcements = ref<Announcement[]>([])
const loading = ref(false)

// 方法
/**
 * 跳转到商品商城
 * 如果用户未登录，会提示登录，选择"继续浏览"时停留在当前页面
 */
const goToShop = () => {
  console.log('goToShop 被调用，用户登录状态:', userStore.isLoggedIn)
  console.log('当前token:', userStore.token)
  console.log('当前用户信息:', userStore.userInfo)
  
  // 检查用户是否已登录
  if (!userStore.isLoggedIn) {
    console.log('用户未登录，显示登录提示')
    ElMessageBox.confirm(
      '您还未登录，登录后可以享受更多功能。是否现在登录？',
      '提示',
      {
        confirmButtonText: '立即登录',
        cancelButtonText: '继续浏览',
        type: 'warning',
      }
    ).then(() => {
      // 用户选择立即登录，跳转到登录页面
      console.log('用户选择立即登录')
      router.push('/login?redirect=/shop')
    }).catch(() => {
      // 用户选择继续浏览，不做任何跳转，停留在当前页面
      console.log('用户选择继续浏览，停留在当前页面')
      ElMessage.info('您选择了继续浏览，停留在当前页面')
    })
  } else {
    // 用户已登录，直接跳转到商城
    console.log('用户已登录，跳转到商城')
    router.push('/shop')
  }
}

const goToUserGuide = () => {
  router.push('/user-guide')
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

/**
 * 加载公告数据
 * 从后端接口获取最新公告，如果接口失败则使用模拟数据
 */
const loadAnnouncements = async () => {
  try {
    loading.value = true
    
    // 从接口获取公告数据 - 根据接口文档，公告接口无需权限
    const response = await publicGet(API_ROUTES.ANNOUNCEMENTS, {
      pageSize: 5,
      pageIndex: 1
    })
    
    // 根据接口文档，成功响应code为200
    if (response.code === 200) {
      announcements.value = response.data.items || []
    } else {
      throw new Error(response.message || '获取公告失败')
    }
  } catch (error) {
    console.error('获取公告失败:', error)
  } finally {
    loading.value = false
  }
}

const viewAnnouncement = (announcement: Announcement) => {
  // 可以跳转到公告详情页或显示弹窗
  ElMessage.info(`查看公告：${announcement.title}`)
}

// 生命周期
onMounted(() => {
  loadAnnouncements()
  // 模拟加载服务微信二维码
  // 实际应用中，这里应该从后端获取或存储在用户状态中
  // serviceQRCode.value = 'https://example.com/service-qr.png' 
})
</script>

<style scoped>
.home-page {
  min-height: 100vh;
}

/* 头部横幅 */
.hero-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 80px 0;
  display: flex;
  align-items: center;
  min-height: 500px;
}

.hero-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
}

.hero-content h1 {
  font-size: 48px;
  font-weight: 700;
  margin: 0 0 20px 0;
  line-height: 1.2;
}

.hero-content p {
  font-size: 18px;
  margin: 0 0 30px 0;
  opacity: 0.9;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  gap: 16px;
}

.hero-actions .el-button {
  padding: 12px 24px;
  font-size: 16px;
  border-radius: 8px;
}

.hero-image {
  text-align: center;
}

.hero-image img {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

/* 特色服务 */
.features-section {
  padding: 80px 0;
  background: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.features-section h2 {
  text-align: center;
  font-size: 36px;
  font-weight: 600;
  margin: 0 0 60px 0;
  color: #333;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
}

.feature-card {
  background: white;
  padding: 40px 30px;
  border-radius: 16px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.feature-icon .el-icon {
  font-size: 32px;
  color: white;
}

.feature-card h3 {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #333;
}

.feature-card p {
  color: #666;
  line-height: 1.6;
  margin: 0;
}

/* 公告展示 */
.announcements-section {
  padding: 80px 0;
  background: white;
}

.announcements-section h2 {
  text-align: center;
  font-size: 36px;
  font-weight: 600;
  margin: 0 0 60px 0;
  color: #333;
}

.announcements-list {
  display: grid;
  gap: 24px;
}

.announcement-card {
  background: #f8f9fa;
  padding: 24px;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid #667eea;
}

.announcement-card:hover {
  background: #e9ecef;
  transform: translateX(5px);
}

.announcement-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.announcement-header h3 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: #333;
}

.announcement-time {
  font-size: 14px;
  color: #666;
}

.announcement-content {
  color: #666;
  line-height: 1.6;
  margin: 0;
}

/* 公司介绍 */
.about-section {
  padding: 80px 0;
  background: #f8f9fa;
}

.about-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;
}

.about-text h2 {
  font-size: 36px;
  font-weight: 600;
  margin: 0 0 24px 0;
  color: #333;
}

.about-text p {
  font-size: 16px;
  line-height: 1.8;
  color: #666;
  margin: 0 0 20px 0;
}

.about-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  margin-top: 40px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 36px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.about-image {
  text-align: center;
}

.about-image img {
  max-width: 100%;
  height: auto;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
}

/* 联系信息 */
.contact-section {
  padding: 80px 0;
  background: white;
}

.contact-section h2 {
  text-align: center;
  font-size: 36px;
  font-weight: 600;
  margin: 0 0 60px 0;
  color: #333;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 40px;
}

.contact-item {
  text-align: center;
  padding: 40px 30px;
  background: #f8f9fa;
  border-radius: 16px;
  transition: transform 0.3s ease;
}

.contact-item:hover {
  transform: translateY(-5px);
}

.contact-item .el-icon {
  font-size: 48px;
  color: #667eea;
  margin-bottom: 20px;
}

.contact-item h3 {
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #333;
}

.contact-item p {
  color: #666;
  margin: 8px 0;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hero-content {
    grid-template-columns: 1fr;
    gap: 40px;
    text-align: center;
  }
  
  .hero-content h1 {
    font-size: 32px;
  }
  
  .hero-content p {
    font-size: 16px;
  }
  
  .hero-actions {
    justify-content: center;
  }
  
  .about-content {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  
  .about-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .footer-content {
    flex-direction: column;
    text-align: center;
  }
  
  .footer-info {
    text-align: center;
  }
}

@media (max-width: 480px) {
  .hero-section {
    padding: 60px 0;
  }
  
  .hero-content h1 {
    font-size: 28px;
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .contact-grid {
    grid-template-columns: 1fr;
  }
  
  .about-stats {
    grid-template-columns: 1fr;
  }
}
</style> 