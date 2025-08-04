<template>
  <div class="notifications-page">
    <div class="page-header">
      <h1>通知中心</h1>
      <p>查看您的所有通知消息</p>
    </div>

    <!-- 筛选和操作栏 -->
    <div class="filter-section">
      <el-card class="filter-card">
        <div class="filter-row">
          <div class="filter-item">
            <label>通知类型：</label>
            <el-select v-model="filterType" placeholder="选择通知类型" clearable>
              <el-option
                v-for="type in notificationTypes"
                :key="type.value"
                :label="type.label"
                :value="type.value"
              />
            </el-select>
          </div>
          
          <div class="filter-item">
            <label>状态：</label>
            <el-select v-model="filterStatus" placeholder="选择状态" clearable>
              <el-option label="全部" value="" />
              <el-option label="未读" value="unread" />
              <el-option label="已读" value="read" />
            </el-select>
          </div>
          
          <div class="filter-item">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="handleReset">重置</el-button>
          </div>
          
          <div class="filter-item">
            <el-button type="success" @click="markAllAsRead">全部标记为已读</el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 通知列表 -->
    <div class="notifications-list">
      <el-card 
        v-for="notification in notifications" 
        :key="notification.id" 
        class="notification-card"
        :class="{ 'unread': !notification.isRead }"
      >
        <div class="notification-content">
          <div class="notification-header">
            <div class="notification-info">
              <div class="notification-title">
                <el-icon class="notification-icon" :class="getNotificationIcon(notification.type)">
                  <component :is="getNotificationIcon(notification.type)" />
                </el-icon>
                <span class="title-text">{{ notification.title }}</span>
                <el-tag 
                  v-if="!notification.isRead" 
                  type="warning" 
                  size="small"
                >
                  未读
                </el-tag>
              </div>
              <div class="notification-meta">
                <span class="notification-time">{{ formatDate(notification.createTime) }}</span>
                <span class="notification-type">{{ getNotificationTypeText(notification.type) }}</span>
              </div>
            </div>
            
            <div class="notification-actions">
              <el-button 
                v-if="!notification.isRead" 
                type="text" 
                size="small"
                @click="markAsRead(notification.id)"
              >
                标记已读
              </el-button>
              <el-button 
                type="text" 
                size="small"
                class="delete-btn"
                @click="deleteNotification(notification.id)"
              >
                删除
              </el-button>
            </div>
          </div>
          
          <div class="notification-body">
            <p class="notification-message">{{ notification.content }}</p>
            
            <div v-if="notification.relatedData" class="notification-data">
              <div v-if="notification.type === 'order'" class="order-info">
                <p><strong>订单号：</strong>{{ notification.relatedData.orderNumber }}</p>
                <p><strong>商品：</strong>{{ notification.relatedData.productName }}</p>
                <p><strong>金额：</strong>¥{{ notification.relatedData.amount }}</p>
              </div>
              
              <div v-if="notification.type === 'system'" class="system-info">
                <p><strong>系统通知：</strong>{{ notification.relatedData.message }}</p>
              </div>
            </div>
          </div>
          
          <div v-if="notification.actions && notification.actions.length > 0" class="notification-actions-bottom">
            <el-button 
              v-for="action in notification.actions"
              :key="action.key"
              :type="action.type || 'primary'"
              size="small"
              @click="handleNotificationAction(notification, action)"
            >
              {{ action.text }}
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 空状态 -->
    <div v-if="notifications.length === 0 && !loading" class="empty-state">
      <el-empty description="暂无通知消息" />
    </div>

    <!-- 分页 -->
    <div v-if="total > 0" class="pagination-wrapper">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 通知中心页面
 * 展示用户通知列表、状态管理、操作等功能
 */

import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { get, post, del } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Bell, 
  Message, 
  ShoppingCart, 
  Warning 
} from '@element-plus/icons-vue'

// 路由
const router = useRouter()

// 响应式数据
const loading = ref(false)
interface Notification {
  id: string
  isRead: boolean
  type: string
  title: string
  content: string
  createTime: string
  relatedData?: any
  actions?: any[]
}
const notifications = ref<Notification[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const filterType = ref('')
const filterStatus = ref('')

// 通知类型选项
const notificationTypes = [
  { value: 'system', label: '系统通知' },
  { value: 'order', label: '订单通知' },
  { value: 'payment', label: '支付通知' },
  { value: 'shipping', label: '物流通知' },
  { value: 'promotion', label: '促销通知' }
]

// 方法
const loadNotifications = async () => {
  try {
    loading.value = true
    
    const params = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value,
      type: filterType.value || undefined,
      status: filterStatus.value || undefined
    }
    
    const response = await get(API_ROUTES.NOTIFICATIONS, params)
    
    if (response.code === 200) {
      notifications.value = response.data.items || []
      total.value = response.data.total || 0
    }
  } catch (error) {
    console.error('加载通知失败:', error)
    ElMessage.error('加载通知失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadNotifications()
}

const handleReset = () => {
  filterType.value = ''
  filterStatus.value = ''
  currentPage.value = 1
  loadNotifications()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadNotifications()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadNotifications()
}

const markAsRead = async (notificationId: string) => {
  try {
    const response = await post(API_ROUTES.MARK_NOTIFICATION_READ, { notificationId })
    
    if (response.code === 200) {
      ElMessage.success('已标记为已读')
      loadNotifications()
    }
  } catch (error) {
    console.error('标记已读失败:', error)
    ElMessage.error('标记已读失败')
  }
}

const markAllAsRead = async () => {
  try {
    await ElMessageBox.confirm('确定要将所有通知标记为已读吗？', '确认操作', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await post(API_ROUTES.MARK_ALL_NOTIFICATIONS_READ)
    
    if (response.code === 200) {
      ElMessage.success('已全部标记为已读')
      loadNotifications()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('标记全部已读失败:', error)
      ElMessage.error('标记全部已读失败')
    }
  }
}

const deleteNotification = async (notificationId: string) => {
  try {
    await ElMessageBox.confirm('确定要删除这条通知吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await del(`${API_ROUTES.NOTIFICATIONS}/${notificationId}`)
    
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadNotifications()
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除通知失败:', error)
      ElMessage.error('删除通知失败')
    }
  }
}

const handleNotificationAction = (notification: any, action: any) => {
  switch (action.key) {
    case 'view_order':
      router.push(`/orders?orderNumber=${notification.relatedData.orderNumber}`)
      break
    case 'pay_order':
      router.push(`/payment?orderNumber=${notification.relatedData.orderNumber}`)
      break
    case 'view_detail':
      // 查看详情逻辑
      break
    default:
      console.log('未知操作:', action.key)
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  
  // 小于1分钟
  if (diff < 60000) {
    return '刚刚'
  }
  
  // 小于1小时
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}分钟前`
  }
  
  // 小于24小时
  if (diff < 86400000) {
    return `${Math.floor(diff / 3600000)}小时前`
  }
  
  // 小于7天
  if (diff < 604800000) {
    return `${Math.floor(diff / 86400000)}天前`
  }
  
  // 超过7天显示具体日期
  return date.toLocaleDateString('zh-CN')
}

const getNotificationIcon = (type: string) => {
  const iconMap: Record<string, any> = {
    system: Bell,
    order: ShoppingCart,
    payment: Bell,
    shipping: Message,
    promotion: Bell,
    warning: Warning
  }
  return iconMap[type] || Bell
}

const getNotificationTypeText = (type: string) => {
  const typeMap: Record<string, string> = {
    system: '系统通知',
    order: '订单通知',
    payment: '支付通知',
    shipping: '物流通知',
    promotion: '促销通知'
  }
  return typeMap[type] || '通知'
}

// 生命周期
onMounted(() => {
  loadNotifications()
})
</script>

<style scoped>
.notifications-page {
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.page-header p {
  font-size: 16px;
  color: #666;
  margin: 0;
}

/* 筛选区域样式 */
.filter-section {
  margin-bottom: 32px;
}

.filter-card {
  border-radius: 12px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-item label {
  font-size: 14px;
  color: #333;
  font-weight: 500;
  white-space: nowrap;
}

/* 通知列表样式 */
.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 32px;
}

.notification-card {
  border-radius: 12px;
  transition: all 0.3s ease;
}

.notification-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.notification-card.unread {
  border-left: 4px solid #409eff;
  background: #f0f9ff;
}

.notification-content {
  padding: 16px;
}

.notification-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.notification-info {
  flex: 1;
}

.notification-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.notification-icon {
  font-size: 16px;
  color: #409eff;
}

.notification-icon.system {
  color: #909399;
}

.notification-icon.order {
  color: #67c23a;
}

.notification-icon.payment {
  color: #e6a23c;
}

.notification-icon.shipping {
  color: #409eff;
}

.notification-icon.promotion {
  color: #f56c6c;
}

.notification-icon.warning {
  color: #e6a23c;
}

.title-text {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.notification-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.notification-actions {
  display: flex;
  gap: 8px;
}

.delete-btn {
  color: #f56c6c;
}

.delete-btn:hover {
  color: #f78989;
}

.notification-body {
  margin-bottom: 12px;
}

.notification-message {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin: 0 0 12px 0;
}

.notification-data {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 12px;
}

.order-info p,
.system-info p {
  font-size: 13px;
  color: #666;
  margin: 0 0 4px 0;
}

.order-info p:last-child,
.system-info p:last-child {
  margin-bottom: 0;
}

.notification-actions-bottom {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 0;
}

/* 分页样式 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .filter-row {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  
  .notification-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .notification-actions {
    align-self: flex-end;
  }
  
  .notification-actions-bottom {
    justify-content: flex-start;
  }
}
</style> 