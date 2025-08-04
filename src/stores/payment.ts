import { defineStore } from 'pinia'
import { ref } from 'vue'
import { get } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

export const usePaymentStore = defineStore('payment', () => {
  // 支付配置数据
  const paymentConfig = ref({
    alipayQRCode: '',
    wechatQRCode: '',
    customerServiceQRCode: '',
    customerServiceQQ: '',
    customerServicePhone: '',
    paymentTip: '请扫码支付，支付完成后请联系客服确认订单',
    serviceTip: '如有问题请联系客服微信或电话',
    alipayEnabled: true,
    wechatEnabled: true
  })

  // 加载支付配置
  const loadPaymentConfig = async () => {
    try {
      const response = await get(API_ROUTES.PAYMENT_CONFIG)
      if (response.code === 200 && response.data) {
        Object.assign(paymentConfig.value, response.data)
      } else {
        // 如果API没有数据，使用默认配置
        console.warn('支付配置API返回空数据，使用默认配置')
      }
    } catch (error) {
      console.error('获取支付配置失败:', error)
      // 使用默认配置
    }
  }

  // 更新支付配置
  const updatePaymentConfig = async (config: any) => {
    try {
      const response = await get(API_ROUTES.PAYMENT_CONFIG_UPDATE, config)
      if (response.code === 200) {
        Object.assign(paymentConfig.value, config)
        return { success: true, message: '支付配置更新成功' }
      } else {
        return { success: false, message: response.message || '支付配置更新失败' }
      }
    } catch (error) {
      console.error('更新支付配置失败:', error)
      return { success: false, message: '更新支付配置失败' }
    }
  }

  return {
    paymentConfig,
    loadPaymentConfig,
    updatePaymentConfig
  }
}) 