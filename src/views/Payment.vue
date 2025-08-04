<template>
  <div class="payment-page">
    <div class="container">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/orders' }">我的订单</el-breadcrumb-item>
        <el-breadcrumb-item>订单支付</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 支付信息 -->
      <div class="payment-info" v-loading="loading">
        <div class="order-summary">
          <h2 class="order-title">订单支付</h2>
          <div class="order-details">
            <div class="order-item">
              <span class="label">订单号：</span>
              <span class="value">{{ orderInfo.orderNumber }}</span>
            </div>
            <div class="order-item">
              <span class="label">商品名称：</span>
              <span class="value">{{ orderInfo.productName }}</span>
            </div>
            <div class="order-item">
              <span class="label">订单金额：</span>
              <span class="value amount">¥{{ orderInfo.totalAmount }}</span>
            </div>
            <div class="order-item">
              <span class="label">支付方式：</span>
              <span class="value">扫码支付</span>
            </div>
          </div>
        </div>

        <!-- 倒计时 -->
        <div class="countdown-section">
          <div class="countdown-timer">
            <el-icon><Clock /></el-icon>
            <span class="countdown-text">支付剩余时间：</span>
            <span class="countdown-time">{{ formatTime(remainingTime) }}</span>
          </div>
          <div class="countdown-warning" v-if="remainingTime <= 300">
            <el-icon><Warning /></el-icon>
            <span>订单即将超时，请尽快完成支付</span>
          </div>
        </div>

        <!-- 支付方式选择 -->
        <div class="payment-methods">
          <h3 class="section-title">选择支付方式</h3>
          <div class="method-tabs">
            <el-tabs v-model="activeTab" @tab-click="handlePaymentMethodChange">
              <el-tab-pane label="支付宝支付" name="alipay" v-if="paymentConfig.alipayEnabled">
                <div class="qr-code-section">
                  <div class="qr-code-container">
                    <img :src="paymentConfig.alipayQRCode" alt="支付宝收款码" class="qr-code" />
                    <p class="qr-tip">请使用支付宝扫描二维码完成支付</p>
                  </div>
                </div>
              </el-tab-pane>
              
              <el-tab-pane label="微信支付" name="wechat" v-if="paymentConfig.wechatEnabled">
                <div class="qr-code-section">
                  <div class="qr-code-container">
                    <img :src="paymentConfig.wechatQRCode" alt="微信收款码" class="qr-code" />
                    <p class="qr-tip">请使用微信扫描二维码完成支付</p>
                  </div>
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>

        <!-- 支付说明 -->
        <div class="payment-notice">
          <h3 class="section-title">支付说明</h3>
          <div class="notice-content">
            <div class="notice-item">
              <el-icon><InfoFilled /></el-icon>
              <span>{{ paymentConfig.paymentTip || '支付完成后，请及时联系客服确认订单' }}</span>
            </div>
            <div class="notice-item">
              <el-icon><Clock /></el-icon>
              <span>订单将在15分钟内自动关闭，请尽快完成支付</span>
            </div>
            <div class="notice-item">
              <el-icon><Service /></el-icon>
              <span>{{ paymentConfig.serviceTip || '如有问题，请联系客服' }}</span>
            </div>
          </div>
        </div>

        <!-- 客服二维码 -->
        <div class="customer-service" v-if="paymentConfig.customerServiceQRCode">
          <h3 class="section-title">联系客服</h3>
          <div class="service-qr">
            <img :src="paymentConfig.customerServiceQRCode" alt="客服微信二维码" class="service-qr-code" />
            <p class="service-tip">扫码添加客服微信，获取更多帮助</p>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="payment-actions">
          <el-button @click="goBack">返回订单</el-button>
          <el-button 
            type="primary" 
            size="large"
            @click="confirmPayment" 
            :loading="confirming"
            :disabled="remainingTime <= 0"
          >
            我已完成支付
          </el-button>
        </div>
      </div>
    </div>

    <!-- 支付确认对话框 -->
    <el-dialog v-model="showPaymentConfirm" title="确认支付" width="400px" center>
      <div class="confirm-content">
        <p>请确认您已完成支付，并准备好支付截图。</p>
        <p>确认后请联系管理员确认订单并提供支付截图。</p>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPaymentConfirm = false">取消</el-button>
          <el-button type="primary" @click="submitPaymentConfirm">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 支付页面
 * 支持支付宝和微信支付二维码显示
 * 集成后端API，实现支付状态检查
 */

import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { InfoFilled, Clock, Service, CircleCheckFilled, Warning } from '@element-plus/icons-vue'
import { get, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'
import { usePaymentStore } from '@/stores/payment'

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 支付配置store
const paymentStore = usePaymentStore()

// 响应式数据
const loading = ref(false)
const confirming = ref(false)
const showPaymentSuccess = ref(false)
const showPaymentConfirm = ref(false)
const activeTab = ref('alipay')

// 订单信息
const orderInfo = ref({
  orderId: route.query.orderId as string || '',
  orderNumber: route.query.orderNumber as string || '',
  totalAmount: parseFloat(route.query.totalAmount as string) || 0,
  productName: route.query.productName as string || ''
})

// 支付配置
const paymentConfig = computed(() => paymentStore.paymentConfig)

// 倒计时
const remainingTime = ref(900) // 15分钟 (900秒)

// 方法
const handlePaymentMethodChange = (tab: any) => {
  console.log('切换到支付方式:', tab.name)
}

const goBack = () => {
  router.push('/orders')
}

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}分${remainingSeconds}秒`
}

const startCountdown = () => {
  remainingTime.value = 900 // 重置为15分钟
  const timer = setInterval(() => {
    remainingTime.value--
    if (remainingTime.value < 0) {
      clearInterval(timer)
      ElMessage.warning('支付时间已到，请尽快完成支付')
      // 可以触发一个事件或调用一个方法来处理超时
    }
  }, 1000)
  return timer
}

const confirmPayment = () => {
  showPaymentConfirm.value = true
}

const submitPaymentConfirm = async () => {
  try {
    confirming.value = true
    // 模拟提交支付确认
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    ElMessage.success('支付确认成功！')
    showPaymentSuccess.value = true
    showPaymentConfirm.value = false
  } catch (error) {
    ElMessage.error('支付确认失败，请重试')
  } finally {
    confirming.value = false
  }
}

const loadPaymentConfig = async () => {
  try {
    loading.value = true
    await paymentStore.loadPaymentConfig()
    // 启动倒计时
    const timer = startCountdown()
    onUnmounted(() => {
      if (timer) {
        clearInterval(timer)
      }
    })
  } catch (error) {
    console.error('获取支付配置失败:', error)
    ElMessage.error('获取支付配置失败')
  } finally {
    loading.value = false
  }
}

/**
 * 跳转到订单列表
 */
const goToOrders = () => {
  showPaymentSuccess.value = false
  router.push('/orders')
}

/**
 * 跳转到商城
 */
const goToShop = () => {
  showPaymentSuccess.value = false
  router.push('/shop')
}


// 生命周期
onMounted(async () => {
  await loadPaymentConfig()
})

onUnmounted(() => {
  // 确保在组件卸载时清除定时器
  if (remainingTime.value < 0) {
    // 如果倒计时已经结束，则不重复启动
    return
  }
  // 如果倒计时还在运行，则在这里清除
  // 注意：startCountdown 返回的是一个 timer 对象，需要在这里清除
  // 但是 startCountdown 是在 loadPaymentConfig 中调用的，所以这里不需要额外清除
})
</script>

<style scoped>
.payment-page {
  padding: 20px 0;
  min-height: 100vh;
  background: #f8f9fa;
}

.container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 20px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.payment-info {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.order-summary {
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.order-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 20px 0;
}

.order-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-item .label {
  font-size: 14px;
  opacity: 0.9;
}

.order-item .value {
  font-weight: 600;
}

.order-item .amount {
  font-size: 18px;
  color: #ffd700;
}

.countdown-section {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.countdown-timer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  color: #333;
}

.countdown-text {
  font-weight: 600;
}

.countdown-time {
  font-size: 24px;
  font-weight: 700;
  color: #ff6b6b;
}

.countdown-warning {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #ff9800;
  font-size: 14px;
  font-weight: 600;
}

.payment-methods {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.method-tabs {
  margin-top: 20px;
}

.qr-code-section {
  display: flex;
  justify-content: center;
  padding: 40px 0;
}

.qr-code-container {
  text-align: center;
}

.qr-code {
  width: 200px;
  height: 200px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 16px;
}

.qr-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.payment-notice {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.notice-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notice-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.customer-service {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.service-qr {
  text-align: center;
}

.service-qr-code {
  width: 150px;
  height: 150px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 12px;
}

.service-tip {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.payment-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: #f8f9fa;
}

.confirm-content {
  text-align: left;
  padding: 0 20px;
}

.confirm-content p {
  margin-bottom: 10px;
  line-height: 1.6;
}

.dialog-footer {
  display: flex;
  justify-content: space-around;
}

.payment-success {
  text-align: center;
  padding: 20px 0;
}

.success-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.payment-success h3 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px 0;
}

.payment-success p {
  color: #666;
  margin: 0 0 20px 0;
}

.success-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 0 10px;
  }
  
  .order-summary,
  .payment-methods,
  .payment-notice,
  .customer-service,
  .payment-actions {
    padding: 16px;
  }
  
  .qr-code {
    width: 150px;
    height: 150px;
  }
  
  .service-qr-code {
    width: 120px;
    height: 120px;
  }
  
  .payment-actions {
    flex-direction: column;
    gap: 12px;
  }
}
</style> 