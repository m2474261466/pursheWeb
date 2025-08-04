<template>
  <div class="admin-dashboard">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">管理员仪表板</h1>
      <p class="page-subtitle">欢迎回来，{{ userStore.userInfo?.companyName || userStore.userInfo?.phone || '管理员' }}</p>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-grid" v-loading="loading">
      <div class="stat-card">
        <div class="stat-icon orders">
          <el-icon><ShoppingCart /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalOrders }}</div>
          <div class="stat-label">总订单数</div>
          <div class="stat-change">
            <span class="change-value positive">+{{ stats.newOrders }}</span>
            <span class="change-label">今日新增</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon revenue">
          <el-icon><Money /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">¥{{ stats.totalRevenue }}</div>
          <div class="stat-label">总收入</div>
          <div class="stat-change">
            <span class="change-value positive">+¥{{ stats.todayRevenue }}</span>
            <span class="change-label">今日收入</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon users">
          <el-icon><User /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalUsers }}</div>
          <div class="stat-label">注册用户</div>
          <div class="stat-change">
            <span class="change-value positive">+{{ stats.newUsers }}</span>
            <span class="change-label">今日新增</span>
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon products">
          <el-icon><Goods /></el-icon>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.totalProducts }}</div>
          <div class="stat-label">商品数量</div>
          <div class="stat-change">
            <span class="change-value neutral">{{ stats.activeProducts }}</span>
            <span class="change-label">在售商品</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 快速操作 -->
      <div class="quick-actions">
        <h3 class="section-title">快速操作</h3>
        <div class="actions-grid">
          <div class="action-card" @click="goToOrders">
            <el-icon><List /></el-icon>
            <span>订单管理</span>
          </div>
          <div class="action-card" @click="goToProducts">
            <el-icon><Goods /></el-icon>
            <span>商品管理</span>
          </div>
          <div class="action-card" @click="goToCategories">
            <el-icon><Folder /></el-icon>
            <span>分类管理</span>
          </div>
          <div class="action-card" @click="goToUsers">
            <el-icon><User /></el-icon>
            <span>用户管理</span>
          </div>
          <div class="action-card" @click="goToAnnouncements">
            <el-icon><Bell /></el-icon>
            <span>公告管理</span>
          </div>
          <div class="action-card" @click="goToUserGuides">
            <el-icon><Document /></el-icon>
            <span>用户须知管理</span>
          </div>
          <div class="action-card" @click="goToPaymentConfig">
            <el-icon><CreditCard /></el-icon>
            <span>支付配置</span>
          </div>
          <div class="action-card" @click="goToInviteCodes">
            <el-icon><Ticket /></el-icon>
            <span>邀请码管理</span>
          </div>
        </div>
      </div>

      <!-- 最近订单 -->
      <div class="recent-orders">
        <div class="section-header">
          <h3 class="section-title">最近订单</h3>
          <el-button type="primary" @click="goToOrders">查看全部</el-button>
        </div>
        <div class="orders-table">
          <el-table :data="recentOrders" style="width: 100%" v-loading="ordersLoading">
            <el-table-column prop="orderNumber" label="订单号" width="150" />
            <el-table-column prop="productName" label="商品名称" />
            <el-table-column prop="totalAmount" label="金额" width="120">
              <template #default="scope">
                ¥{{ scope.row.totalAmount }}
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="getStatusType(scope.row.status)">
                  {{ getStatusText(scope.row.status) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="创建时间" width="180">
              <template #default="scope">
                {{ formatDate(scope.row.createTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="scope">
                <el-button size="small" @click="viewOrder(scope.row)">查看</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 收入统计图表 -->
      <div class="revenue-chart">
        <h3 class="section-title">收入统计</h3>
        <div class="chart-container">
          <div class="chart-placeholder">
            <el-icon><TrendCharts /></el-icon>
            <p>收入趋势图表</p>
            <small>这里可以集成图表库显示收入趋势</small>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 管理员仪表板页面
 * 显示关键统计数据、快速操作和最近订单
 * 集成后端API，实时更新数据
 */

import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { 
  ShoppingCart, 
  Money, 
  User, 
  Goods, 
  List, 
  Bell, 
  CreditCard, 
  Ticket,
  TrendCharts,
  Folder,
  Document
} from '@element-plus/icons-vue'
import { get } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const ordersLoading = ref(false)

// 统计数据
const stats = reactive({
  totalOrders: 0,
  newOrders: 0,
  totalRevenue: 0,
  todayRevenue: 0,
  totalUsers: 0,
  newUsers: 0,
  totalProducts: 0,
  activeProducts: 0
})

// 最近订单
const recentOrders = ref<any[]>([])

// 方法
/**
 * 加载统计数据
 */
const loadStats = async () => {
  try {
    loading.value = true
    
    console.log('开始加载统计数据')
    console.log('API路由:', API_ROUTES.STATISTICS_OVERVIEW)
    
    // 从接口获取统计数据
    const response = await get(API_ROUTES.STATISTICS_OVERVIEW)
    
    console.log('统计接口响应:', response)
    
    // 处理ApiResponse格式（统计接口）- 同时支持大小写
    const success = response.Success || response.success
    const data = response.Data || response.data
    const message = response.Message || response.message
    const code = response.Code || response.code
    
    if (success && data) {
      Object.assign(stats, data)
    } else if (code === 200 && data) {
      // 处理Result格式（兼容）
      Object.assign(stats, data)
    } else {
      throw new Error(message || '获取统计数据失败')
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载最近订单
 */
const loadRecentOrders = async () => {
  try {
    ordersLoading.value = true
    
    console.log('开始加载最近订单')
    console.log('API路由:', API_ROUTES.ORDER_LIST)
    
    // 从接口获取最近订单
    const response = await get(API_ROUTES.ORDER_LIST, {
      pageSize: 10,
      pageIndex: 1
    })
    
    console.log('最近订单响应:', response)
    
    // 处理Result格式（订单接口使用）- 同时支持大小写
    const code = response.Code || response.code
    const data = response.Data || response.data
    const message = response.Message || response.message
    
    if (code === 200 && data) {
      recentOrders.value = data.list || data.List || []
    } else {
      throw new Error(message || '获取最近订单失败')
    }
  } catch (error) {
    console.error('获取最近订单失败:', error)
    ElMessage.error('获取最近订单失败')
  } finally {
    ordersLoading.value = false
  }
}

/**
 * 获取订单状态类型
 */
const getStatusType = (status: number) => {
  const statusTypes: Record<number, string> = {
    0: 'warning',   // 待支付
    1: 'info',      // 待确认
    2: 'primary',   // 待发货
    3: 'success',   // 已发货
    4: 'success'    // 已完成
  }
  return statusTypes[status] || 'info'
}

/**
 * 获取订单状态文本
 */
const getStatusText = (status: number) => {
  const statusTexts: Record<number, string> = {
    0: '待支付',
    1: '待确认',
    2: '待发货',
    3: '已发货',
    4: '已完成'
  }
  return statusTexts[status] || '未知'
}

/**
 * 格式化日期
 */
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

/**
 * 查看订单详情
 */
const viewOrder = (order: any) => {
  router.push(`/admin/orders?orderId=${order.id}`)
}

// 导航方法
const goToOrders = () => router.push('/order-management')
const goToProducts = () => router.push('/product-management')
const goToCategories = () => router.push('/category-management')
const goToUsers = () => router.push('/user-management')
const goToAnnouncements = () => router.push('/announcement-management')
const goToUserGuides = () => router.push('/user-guide-management')
const goToPaymentConfig = () => router.push('/payment-config')
const goToInviteCodes = () => router.push('/invite-code')

// 生命周期
onMounted(() => {
  // 调试信息
  console.log('Dashboard页面加载')
  console.log('用户登录状态:', userStore.isLoggedIn)
  console.log('用户信息:', userStore.userInfo)
  console.log('Token:', userStore.token)
  console.log('是否为管理员:', userStore.isAdmin)
  
  // 检查localStorage中的token
  const storedToken = localStorage.getItem('quotation_token')
  console.log('localStorage中的token:', storedToken)
  
  // 检查用户登录状态
  if (!userStore.isLoggedIn) {
    console.log('用户未登录，跳转到登录页面')
    ElMessage.error('请先登录')
    router.push('/login')
    return
  }
  
  // 检查是否为管理员
  if (!userStore.isAdmin) {
    console.log('用户不是管理员，跳转到首页')
    ElMessage.error('您没有管理员权限')
    router.push('/')
    return
  }
  
  console.log('用户已登录且是管理员，开始加载数据')
  loadStats()
  loadRecentOrders()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 20px;
  min-height: 100vh;
  background: #f8f9fa;
}

.page-header {
  margin-bottom: 30px;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 20px;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.stat-icon.orders {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.users {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.products {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 8px;
}

.change-value {
  font-size: 12px;
  font-weight: 600;
}

.change-value.positive {
  color: #67c23a;
}

.change-value.negative {
  color: #f56c6c;
}

.change-value.neutral {
  color: #909399;
}

.change-label {
  font-size: 12px;
  color: #999;
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

.quick-actions {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.actions-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.action-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
}

.action-card:hover {
  border-color: #409eff;
  background: #f0f8ff;
  transform: translateY(-2px);
}

.action-card .el-icon {
  font-size: 24px;
  color: #409eff;
}

.action-card span {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.recent-orders {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.revenue-chart {
  grid-column: 1 / -1;
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #999;
}

.chart-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.chart-placeholder p {
  font-size: 16px;
  margin: 0 0 8px 0;
}

.chart-placeholder small {
  font-size: 12px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .main-content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 10px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .actions-grid {
    grid-template-columns: 1fr;
  }
  
  .page-title {
    font-size: 24px;
  }
}
</style> 