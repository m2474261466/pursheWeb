<template>
  <el-dialog
    v-model="visible"
    title="订单支付"
    width="600px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    class="payment-dialog"
  >
    <div class="payment-content">
      <!-- 订单信息 -->
      <div class="order-info">
        <h3>订单信息</h3>
        <div class="info-item">
          <span class="label">订单号：</span>
          <span class="value">{{ orderInfo.orderNumber }}</span>
        </div>
        <div class="info-item">
          <span class="label">订单金额：</span>
          <span class="value price">{{ formatAmount(orderInfo.totalAmount) }}</span>
        </div>
        <div class="info-item">
          <span class="label">商品信息：</span>
          <span class="value">{{ orderInfo.productName }}</span>
        </div>
      </div>

      <!-- 支付方式选择 -->
      <div class="payment-methods">
        <h3>选择支付方式</h3>
        <div class="methods-grid">
          <div 
            class="method-item"
            :class="{ active: selectedMethod === 'alipay' }"
            @click="selectedMethod = 'alipay'"
          >
            <div class="method-icon">
              <el-icon size="32" color="#1677ff">
                <AlipayCircleFilled />
              </el-icon>
            </div>
            <div class="method-info">
              <h4>支付宝支付</h4>
              <p>扫码支付，安全便捷</p>
            </div>
          </div>

          <div 
            class="method-item"
            :class="{ active: selectedMethod === 'wechat' }"
            @click="selectedMethod = 'wechat'"
          >
            <div class="method-icon">
              <el-icon size="32" color="#07c160">
                <WechatFilled />
              </el-icon>
            </div>
            <div class="method-info">
              <h4>微信支付</h4>
              <p>扫码支付，快速到账</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 二维码展示区域 -->
      <div class="qr-section" v-if="selectedMethod">
        <h3>{{ selectedMethod === 'alipay' ? '支付宝' : '微信' }}收款码</h3>
        <div class="qr-container">
          <div class="qr-code">
            <img 
              :src="selectedMethod === 'alipay' ? paymentConfig.alipayQRCode : paymentConfig.wechatQRCode" 
              :alt="selectedMethod === 'alipay' ? '支付宝收款码' : '微信收款码'"
            />
          </div>
          <div class="qr-tips">
            <p>请使用{{ selectedMethod === 'alipay' ? '支付宝' : '微信' }}扫描二维码进行支付</p>
            <p class="warning">支付完成后请及时联系客服确认订单</p>
          </div>
        </div>
      </div>

      <!-- 客服信息 -->
      <div class="service-info">
        <h3>联系客服</h3>
        <div class="service-qr">
          <img :src="serviceQRCode" alt="客服微信二维码" />
          <p>扫码添加客服微信</p>
        </div>
        <div class="service-contact">
                      <p><el-icon><Phone /></el-icon> 客服电话：199 1617 2377</p>
            <p><el-icon><Message /></el-icon> 客服QQ：1413617</p>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="closeDialog">关闭</el-button>
        <el-button type="primary" @click="handlePayment" :loading="loading">
          我已支付完成
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
/**
 * 支付弹窗组件
 * 展示支付宝和微信收款二维码，以及客服联系方式
 */

import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Phone, Message } from '@element-plus/icons-vue'
import { usePaymentStore } from '@/stores/payment'

// Props
interface Props {
  visible: boolean
  orderInfo: {
    orderNumber: string
    totalAmount: number
    productName: string
  }
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:visible': [value: boolean]
  'payment-success': []
}>()

// 支付配置store
const paymentStore = usePaymentStore()

// 响应式数据
const selectedMethod = ref('alipay')
const loading = ref(false)

// 支付配置
const paymentConfig = computed(() => paymentStore.paymentConfig)

// 服务二维码
const serviceQRCode = computed(() => paymentStore.paymentConfig.customerServiceQRCode)

// 方法
const handlePayment = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('感谢您的支付！客服将尽快确认您的订单')
    emit('payment-success')
    emit('update:visible', false)
  }, 2000)
}

const closeDialog = () => {
  emit('update:visible', false)
}

// 格式化金额
const formatAmount = (amount: number) => {
  return `¥${amount.toFixed(2)}`
}
</script>

<style scoped>
.payment-dialog {
  border-radius: 12px;
}

.payment-content {
  padding: 20px 0;
}

/* 订单信息样式 */
.order-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.order-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.info-item:last-child {
  margin-bottom: 0;
}

.label {
  font-size: 14px;
  color: #666;
}

.value {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

.price {
  color: #e74c3c;
  font-size: 16px;
  font-weight: 600;
}

/* 支付方式样式 */
.payment-methods {
  margin-bottom: 24px;
}

.payment-methods h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.methods-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.method-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.method-item:hover {
  border-color: #667eea;
  background: #f8f9ff;
}

.method-item.active {
  border-color: #667eea;
  background: #f0f2ff;
}

.method-icon {
  flex-shrink: 0;
}

.method-info h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
}

.method-info p {
  font-size: 12px;
  color: #666;
  margin: 0;
}

/* 二维码区域样式 */
.qr-section {
  margin-bottom: 24px;
}

.qr-section h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.qr-container {
  display: flex;
  align-items: center;
  gap: 24px;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.qr-code {
  flex-shrink: 0;
}

.qr-code img {
  width: 200px;
  height: 200px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.qr-tips {
  flex: 1;
}

.qr-tips p {
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
  line-height: 1.5;
}

.qr-tips .warning {
  color: #e74c3c;
  font-weight: 500;
}

/* 客服信息样式 */
.service-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.service-info h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.service-qr {
  text-align: center;
  margin-bottom: 16px;
}

.service-qr img {
  width: 133px;
  height: 200px;
  border-radius: 8px;
  border: 1px solid #e9ecef;
  margin-bottom: 8px;
}

.service-qr p {
  font-size: 12px;
  color: #666;
  margin: 0;
}

.service-contact p {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
  margin: 0 0 8px 0;
}

.service-contact p:last-child {
  margin-bottom: 0;
}

/* 对话框底部样式 */
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .methods-grid {
    grid-template-columns: 1fr;
  }
  
  .qr-container {
    flex-direction: column;
    text-align: center;
  }
  
  .qr-code img {
    width: 180px;
    height: 180px;
  }
  
  .service-qr img {
    width: 100px;
    height: 150px;
  }
}
</style> 