<template>
  <div class="orders-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1>我的订单</h1>
        <p>查看和管理您的所有订单</p>
      </div>
    </div>

    <!-- 订单统计 -->
    <div class="stats-section">
      <div class="stats-container">
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Document /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ userStats.totalOrders }}</div>
            <div class="stat-label">总订单数</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon completed">
            <el-icon><Check /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ userStats.completedOrders }}</div>
            <div class="stat-label">已完成</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon pending">
            <el-icon><Clock /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-number">{{ userStats.pendingOrders }}</div>
            <div class="stat-label">待处理</div>
          </div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon total">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-content">
            <div class="stat-number">¥{{ userStats.totalSpent }}</div>
            <div class="stat-label">总消费</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 订单筛选 -->
    <div class="filter-section">
      <div class="filter-container">
        <div class="status-filter">
          <el-button
            v-for="status in orderStatuses"
            :key="status.value"
            :type="selectedStatus === status.value ? 'primary' : 'default'"
            @click="selectStatus(status.value)"
            class="status-btn"
          >
            {{ status.label }}
          </el-button>
        </div>
        
        <div class="search-filter">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索订单号或商品名称"
            prefix-icon="Search"
            clearable
            @input="handleSearch"
          />
        </div>
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="orders-section">
      <div class="orders-container">
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="3" animated />
          <el-skeleton :rows="3" animated />
          <el-skeleton :rows="3" animated />
        </div>
        
        <div v-else-if="filteredOrders.length === 0" class="empty-container">
          <el-empty description="暂无订单" />
        </div>
        
        <div v-else class="orders-list">
          <div
            v-for="order in filteredOrders"
            :key="order.id"
            class="order-card"
          >
            <div class="order-header">
              <div class="order-info">
                <span class="order-number">{{ order.numericalOrder }}</span>
                <span class="order-time">{{ formatDate(order.createTime) }}</span>
              </div>
              <div class="order-status">
                <el-tag :type="getStatusType(order.status)">
                  {{ getStatusText(order.status) }}
                </el-tag>
              </div>
            </div>
            
            <div class="order-content">
              <div class="product-info">
                <img :src="order.productImage" :alt="order.productName" class="product-image" />
                <div class="product-details">
                  <h3 class="product-name">{{ order.productName }}</h3>
                  <p class="product-spec">{{ order.productSpec }}</p>
                  <div class="product-meta">
                    <span class="quantity">数量：{{ order.quantity }}</span>
                    <span class="unit-price">单价：¥{{ order.unitPrice }}</span>
                  </div>
                </div>
              </div>
              
              <div class="order-amount">
                <div class="amount-label">订单金额</div>
                <div class="amount-value">¥{{ order.totalAmount }}</div>
              </div>
            </div>
            
            <div class="order-footer">
              <div class="delivery-info" v-if="order.receiverName">
                <span class="delivery-label">收货信息：</span>
                <span class="delivery-content">
                  {{ order.receiverName }} {{ order.receiverPhone }}
                  {{ order.receiverAddress }}
                </span>
              </div>
              
              <div class="tracking-info" v-if="order.trackingNumber">
                <span class="tracking-label">物流信息：</span>
                <span class="tracking-content">
                  {{ order.courierCompany }} {{ order.trackingNumber }}
                </span>
              </div>
              
              <div class="order-actions">
                <el-button
                  v-if="order.status === 0"
                  type="primary"
                  size="small"
                  @click="payOrder(order)"
                >
                  立即支付
                </el-button>
                
                <el-button
                  v-if="order.status === 3"
                  type="success"
                  size="small"
                  @click="confirmReceive(order)"
                >
                  确认收货
                </el-button>
                
                <el-button
                  v-if="order.status === 0"
                  type="danger"
                  size="small"
                  @click="cancelOrder(order)"
                >
                  取消订单
                </el-button>
                
                <el-button
                  type="info"
                  size="small"
                  @click="viewOrderDetail(order)"
                >
                  查看详情
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div v-if="totalPages > 1" class="pagination-section">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="totalItems"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 订单详情弹窗 -->
    <el-dialog
      v-model="showOrderDialog"
      title="订单详情"
      width="800px"
      class="order-dialog"
    >
      <div v-if="selectedOrder" class="order-detail">
        <div class="detail-section">
          <h3>订单信息</h3>
          <div class="detail-grid">
            <div class="detail-item">
              <label>订单号：</label>
              <span>{{ selectedOrder.numericalOrder }}</span>
            </div>
            <div class="detail-item">
              <label>下单时间：</label>
              <span>{{ formatDate(selectedOrder.createTime) }}</span>
            </div>
            <div class="detail-item">
              <label>订单状态：</label>
              <el-tag :type="getStatusType(selectedOrder.status)">
                {{ getStatusText(selectedOrder.status) }}
              </el-tag>
            </div>
            <div class="detail-item">
              <label>订单金额：</label>
              <span class="amount">¥{{ selectedOrder.totalAmount }}</span>
            </div>
          </div>
        </div>
        
        <div class="detail-section">
          <h3>商品信息</h3>
          <div class="product-detail">
            <img :src="selectedOrder.productImage" :alt="selectedOrder.productName" />
            <div class="product-info">
              <h4>{{ selectedOrder.productName }}</h4>
              <p>{{ selectedOrder.productSpec }}</p>
              <div class="product-meta">
                <span>数量：{{ selectedOrder.quantity }}</span>
                <span>单价：¥{{ selectedOrder.unitPrice }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="detail-section" v-if="selectedOrder.receiverName">
          <h3>收货信息</h3>
          <div class="delivery-detail">
            <p><strong>收货人：</strong>{{ selectedOrder.receiverName }}</p>
            <p><strong>联系电话：</strong>{{ selectedOrder.receiverPhone }}</p>
            <p><strong>收货地址：</strong>{{ selectedOrder.receiverAddress }}</p>
          </div>
        </div>
        
        <div class="detail-section" v-if="selectedOrder.trackingNumber">
          <h3>物流信息</h3>
          <div class="tracking-detail">
            <p><strong>快递公司：</strong>{{ selectedOrder.courierCompany }}</p>
            <p><strong>快递单号：</strong>{{ selectedOrder.trackingNumber }}</p>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 支付弹窗 -->
    <el-dialog
      v-model="showPaymentDialog"
      title="订单支付"
      width="500px"
      class="payment-dialog"
    >
      <div v-if="paymentOrder" class="payment-content">
        <div class="payment-info">
          <h3>订单信息</h3>
          <p><strong>订单号：</strong>{{ paymentOrder.numericalOrder }}</p>
          <p><strong>商品名称：</strong>{{ paymentOrder.productName }}</p>
          <p><strong>支付金额：</strong><span class="payment-amount">¥{{ paymentOrder.totalAmount }}</span></p>
        </div>
        
        <div class="payment-methods">
          <h3>选择支付方式</h3>
          <div class="payment-options">
            <el-radio-group v-model="selectedPaymentMethod">
              <el-radio label="alipay">
                <div class="payment-option">
                  <img src="/src/assets/AliPay.png" alt="支付宝" />
                  <span>支付宝</span>
                </div>
              </el-radio>
              <el-radio label="wechat">
                <div class="payment-option">
                  <img src="/src/assets/wechatPay.jpg" alt="微信支付" />
                  <span>微信支付</span>
                </div>
              </el-radio>
            </el-radio-group>
          </div>
        </div>
        
        <div class="payment-qr" v-if="selectedPaymentMethod">
          <h3>扫码支付</h3>
          <div class="qr-code">
            <img :src="getPaymentQR(selectedPaymentMethod)" alt="支付二维码" />
          </div>
          <p class="payment-tip">请使用{{ selectedPaymentMethod === 'alipay' ? '支付宝' : '微信' }}扫码完成支付</p>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showPaymentDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmPayment">确认支付</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 订单管理页面
 * 展示用户订单列表，支持状态筛选、搜索、订单详情查看等功能
 */

import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Check, Clock, Money, Search } from '@element-plus/icons-vue'
import { get, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'
import { usePaymentStore } from '@/stores/payment'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()
const paymentStore = usePaymentStore()

// 响应式数据
const loading = ref(false)
const orders = ref<any[]>([])
const userStats = ref({
  totalOrders: 0,
  completedOrders: 0,
  pendingOrders: 0,
  totalSpent: 0
})
const selectedStatus = ref('all')
const searchKeyword = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const showOrderDialog = ref(false)
const selectedOrder = ref<any>(null)
const showPaymentDialog = ref(false)
const paymentOrder = ref<any>(null)
const selectedPaymentMethod = ref('')

// 订单状态
const orderStatuses = [
  { label: '全部', value: 'all' },
  { label: '待支付', value: '0' },
  { label: '待确认', value: '1' },
  { label: '制作中', value: '2' },
  { label: '已发货', value: '3' },
  { label: '已完成', value: '4' },
  { label: '已取消', value: '5' }
]

// 计算属性
const filteredOrders = computed(() => {
  let filtered = orders.value
  
  // 状态筛选
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(order => order.status.toString() === selectedStatus.value)
  }
  
  // 关键词搜索
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    filtered = filtered.filter(order => 
      order.numericalOrder.toLowerCase().includes(keyword) ||
      order.productName.toLowerCase().includes(keyword)
    )
  }
  
  return filtered
})

const totalItems = ref(0)
const totalPages = computed(() => Math.ceil(totalItems.value / pageSize.value))

/**
 * 加载用户订单列表
 * 从后端接口获取用户订单数据，支持分页和状态筛选
 */
const loadOrders = async () => {
  loading.value = true
  
  try {
    // 构建请求参数 - 根据接口文档
    const params: any = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value
    }
    
    // 如果选择了特定状态，添加状态参数
    if (selectedStatus.value !== 'all') {
      params.status = parseInt(selectedStatus.value)
    }
    
    // 如果有搜索关键词，添加搜索参数
    if (searchKeyword.value.trim()) {
      params.keyword = searchKeyword.value.trim()
    }
    
    // 调用后端接口获取订单列表 - 需要用户登录
    const response = await get(API_ROUTES.ORDER_LIST, params)
    
    // 根据接口文档，成功响应code为200
    if (response.code === 200) {
      orders.value = response.data?.list || []
      totalItems.value = response.data?.total || 0
      
      // 更新用户统计信息
      if (response.data?.stats) {
        userStore.setUserStats(response.data.stats)
      }
    } else {
      ElMessage.error(response.message || '加载订单失败')
    }
  } catch (error) {
    console.error('加载订单失败:', error)
    ElMessage.error('加载订单失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

const selectStatus = (status: string) => {
  selectedStatus.value = status
  currentPage.value = 1
}

const handleSearch = () => {
  currentPage.value = 1
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusType = (status: number) => {
  switch (status) {
    case 0: return 'warning'   // 待支付
    case 1: return 'info'      // 待确认
    case 2: return 'primary'   // 制作中
    case 3: return 'success'   // 已发货
    case 4: return 'success'   // 已完成
    case 5: return 'danger'    // 已取消
    default: return ''
  }
}

const getStatusText = (status: number) => {
  switch (status) {
    case 0: return '待支付'
    case 1: return '待确认'
    case 2: return '制作中'
    case 3: return '已发货'
    case 4: return '已完成'
    case 5: return '已取消'
    default: return '未知状态'
  }
}

const viewOrderDetail = (order: any) => {
  selectedOrder.value = order
  showOrderDialog.value = true
}

const payOrder = (order: any) => {
  paymentOrder.value = order
  selectedPaymentMethod.value = ''
  showPaymentDialog.value = true
}

const getPaymentQR = (method: string) => {
  // 模拟支付二维码
  return method === 'alipay' 
    ? 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzAwYjNmZiIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIj7mnInml6DmnInml6A8L3RleHQ+PC9zdmc+' 
    : 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzAwYzEwMCIvPjx0ZXh0IHg9IjEwMCIgeT0iMTAwIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIj7mnInml6DmnInml6A8L3RleHQ+PC9zdmc+'
}

const confirmPayment = async () => {
  if (!selectedPaymentMethod.value) {
    ElMessage.warning('请选择支付方式')
    return
  }
  
  try {
    // 模拟支付成功
    ElMessage.success('支付成功')
    showPaymentDialog.value = false
    
    // 更新订单状态
    if (paymentOrder.value) {
      paymentOrder.value.status = 1
      await loadOrders() // 重新加载订单列表
    }
  } catch (error) {
    ElMessage.error('支付失败，请重试')
  }
}

const confirmReceive = async (order: any) => {
  try {
    await ElMessageBox.confirm('确认已收到商品？', '确认收货', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 添加适当的延迟模拟网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟确认收货
    order.status = 4
    ElMessage.success('确认收货成功')
    
    // 重新加载订单列表
    await loadOrders()
  } catch (error) {
    // 用户取消
  }
}

const cancelOrder = async (order: any) => {
  try {
    await ElMessageBox.confirm('确认取消该订单？', '取消订单', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 添加适当的延迟模拟网络请求
    await new Promise(resolve => setTimeout(resolve, 500))
    
    // 模拟取消订单
    order.status = 5
    ElMessage.success('订单已取消')
    
    // 重新加载订单列表
    await loadOrders()
  } catch (error) {
    // 用户取消
  }
}

// 生命周期
onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.orders-page {
  min-height: 100vh;
  background: #f8f9fa;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 0;
  text-align: center;
}

.header-content h1 {
  font-size: 32px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.header-content p {
  font-size: 16px;
  opacity: 0.9;
  margin: 0;
}

.stats-section {
  background: white;
  padding: 24px 0;
  border-bottom: 1px solid #e9ecef;
}

.stats-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #409eff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.stat-icon.completed {
  background: #67c23a;
}

.stat-icon.pending {
  background: #e6a23c;
}

.stat-icon.total {
  background: #f56c6c;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.filter-section {
  background: white;
  padding: 24px 0;
  border-bottom: 1px solid #e9ecef;
}

.filter-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.status-filter {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.status-btn {
  border-radius: 20px;
  padding: 8px 16px;
}

.search-filter {
  min-width: 300px;
}

.orders-section {
  padding: 40px 0;
}

.orders-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.loading-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.empty-container {
  text-align: center;
  padding: 60px 0;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.order-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-number {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.order-time {
  font-size: 12px;
  color: #666;
}

.order-content {
  display: flex;
  padding: 20px;
  gap: 20px;
  align-items: center;
}

.product-info {
  display: flex;
  gap: 16px;
  flex: 1;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  object-fit: cover;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.product-spec {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.product-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.order-amount {
  text-align: right;
  min-width: 120px;
}

.amount-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.amount-value {
  font-size: 18px;
  font-weight: 600;
  color: #e74c3c;
}

.order-footer {
  padding: 16px 20px;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
}

.delivery-info,
.tracking-info {
  margin-bottom: 12px;
  font-size: 14px;
  color: #666;
}

.delivery-label,
.tracking-label {
  font-weight: 600;
  color: #333;
}

.order-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.pagination-section {
  background: white;
  padding: 24px 0;
  text-align: center;
  border-top: 1px solid #e9ecef;
}

/* 订单详情弹窗样式 */
.order-dialog {
  border-radius: 12px;
}

.order-detail {
  max-height: 600px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e9ecef;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-item label {
  font-weight: 600;
  color: #666;
  min-width: 80px;
}

.detail-item .amount {
  font-weight: 600;
  color: #e74c3c;
}

.product-detail {
  display: flex;
  gap: 16px;
  align-items: center;
}

.product-detail img {
  width: 100px;
  height: 100px;
  border-radius: 8px;
  object-fit: cover;
}

.product-detail .product-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.product-detail .product-info p {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.product-detail .product-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.delivery-detail p,
.tracking-detail p {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

.delivery-detail p:last-child,
.tracking-detail p:last-child {
  margin-bottom: 0;
}

/* 支付弹窗样式 */
.payment-dialog {
  border-radius: 12px;
}

.payment-content {
  text-align: center;
}

.payment-info {
  margin-bottom: 24px;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.payment-info h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.payment-info p {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #666;
}

.payment-info p:last-child {
  margin-bottom: 0;
}

.payment-amount {
  font-weight: 600;
  color: #e74c3c;
  font-size: 18px;
}

.payment-methods {
  margin-bottom: 24px;
}

.payment-methods h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.payment-options {
  display: flex;
  justify-content: center;
  gap: 20px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 8px;
}

.payment-option img {
  width: 24px;
  height: 24px;
}

.payment-qr {
  margin-top: 24px;
}

.payment-qr h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.qr-code {
  margin-bottom: 16px;
}

.qr-code img {
  width: 200px;
  height: 200px;
  border: 1px solid #e9ecef;
  border-radius: 8px;
}

.payment-tip {
  font-size: 14px;
  color: #666;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header {
    padding: 30px 0;
  }
  
  .header-content h1 {
    font-size: 28px;
  }
  
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .filter-container {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-filter {
    min-width: auto;
  }
  
  .order-content {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .product-info {
    flex-direction: column;
    text-align: center;
  }
  
  .order-amount {
    text-align: center;
  }
  
  .order-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .detail-grid {
    grid-template-columns: 1fr;
  }
  
  .product-detail {
    flex-direction: column;
    text-align: center;
  }
  
  .payment-options {
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 480px) {
  .stats-container {
    grid-template-columns: 1fr;
  }
  
  .status-filter {
    justify-content: center;
  }
  
  .order-actions {
    flex-direction: column;
  }
  
  .order-actions .el-button {
    width: 100%;
  }
}
</style> 