<template>
  <div class="payment-config">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">支付配置</h1>
      <p class="page-subtitle">管理支付收款码和客服联系方式</p>
    </div>

    <!-- 支付配置表单 -->
    <div class="config-section">
      <el-form
        ref="configFormRef"
        :model="configForm"
        :rules="configRules"
        label-width="120px"
        class="config-form"
      >
        <!-- 支付宝配置 -->
        <div class="payment-group">
          <h3 class="group-title">
            <el-icon><Document /></el-icon>
            支付宝配置
          </h3>
          
          <el-form-item label="支付宝收款码" prop="alipayQRCode">
            <div class="qr-upload-section">
              <el-upload
                class="qr-uploader"
                :action="uploadAction"
                :headers="uploadHeaders"
                :show-file-list="false"
                :on-success="handleAlipayUploadSuccess"
                :on-error="handleUploadError"
                :before-upload="beforeUpload"
                accept="image/*"
              >
                <img v-if="configForm.alipayQRCode" :src="configForm.alipayQRCode" class="qr-image" />
                <el-icon v-else class="qr-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">点击上传支付宝收款码</div>
            </div>
          </el-form-item>
          
          <el-form-item label="支付宝状态">
            <el-switch v-model="configForm.alipayEnabled" />
          </el-form-item>
        </div>

        <!-- 微信支付配置 -->
        <div class="payment-group">
          <h3 class="group-title">
            <el-icon><Document /></el-icon>
            微信支付配置
          </h3>
          
          <el-form-item label="微信收款码" prop="wechatQRCode">
            <div class="qr-upload-section">
              <el-upload
                class="qr-uploader"
                :action="uploadAction"
                :headers="uploadHeaders"
                :show-file-list="false"
                :on-success="handleWechatUploadSuccess"
                :on-error="handleUploadError"
                :before-upload="beforeUpload"
                accept="image/*"
              >
                <img v-if="configForm.wechatQRCode" :src="configForm.wechatQRCode" class="qr-image" />
                <el-icon v-else class="qr-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">点击上传微信收款码</div>
            </div>
          </el-form-item>
          
          <el-form-item label="微信支付状态">
            <el-switch v-model="configForm.wechatEnabled" />
          </el-form-item>
        </div>

        <!-- 客服配置 -->
        <div class="payment-group">
          <h3 class="group-title">
            <el-icon><Service /></el-icon>
            客服配置
          </h3>
          
          <el-form-item label="客服微信二维码" prop="customerServiceQRCode">
            <div class="qr-upload-section">
              <el-upload
                class="qr-uploader"
                :action="uploadAction"
                :headers="uploadHeaders"
                :show-file-list="false"
                :on-success="handleServiceUploadSuccess"
                :on-error="handleUploadError"
                :before-upload="beforeUpload"
                accept="image/*"
              >
                <img v-if="configForm.customerServiceQRCode" :src="configForm.customerServiceQRCode" class="qr-image" />
                <el-icon v-else class="qr-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tip">点击上传客服微信二维码</div>
            </div>
          </el-form-item>
          
          <el-form-item label="客服电话" prop="customerServicePhone">
            <el-input v-model="configForm.customerServicePhone" placeholder="请输入客服电话" />
          </el-form-item>
          
          <el-form-item label="客服QQ" prop="customerServiceQQ">
            <el-input v-model="configForm.customerServiceQQ" placeholder="请输入客服QQ" />
          </el-form-item>
        </div>

        <!-- 支付说明 -->
        <div class="payment-group">
          <h3 class="group-title">
            <el-icon><Document /></el-icon>
            支付说明
          </h3>
          
          <el-form-item label="支付提示文案" prop="paymentTip">
            <el-input
              v-model="configForm.paymentTip"
              type="textarea"
              :rows="3"
              placeholder="请输入支付提示文案，如：请扫码支付，支付完成后请联系客服确认订单"
            />
          </el-form-item>
          
          <el-form-item label="客服提示文案" prop="serviceTip">
            <el-input
              v-model="configForm.serviceTip"
              type="textarea"
              :rows="3"
              placeholder="请输入客服提示文案，如：如有问题请联系客服微信或电话"
            />
          </el-form-item>
        </div>


        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button @click="resetForm">重置</el-button>
          <el-button type="primary" @click="saveConfig" :loading="saving">保存配置</el-button>
        </div>
      </el-form>
    </div>

    <!-- 预览区域 -->
    <div class="preview-section">
      <h3 class="preview-title">支付页面预览</h3>
      <div class="preview-content">
        <div class="payment-preview">
          <div class="preview-header">
            <h4>订单支付</h4>
            <p class="preview-tip">{{ configForm.paymentTip || '请扫码支付，支付完成后请联系客服确认订单' }}</p>
          </div>
          
          <div class="preview-qr-codes">
            <div v-if="configForm.alipayEnabled && configForm.alipayQRCode" class="qr-code-item">
              <h5>支付宝支付</h5>
              <img :src="configForm.alipayQRCode" alt="支付宝收款码" class="preview-qr-image" />
            </div>
            
            <div v-if="configForm.wechatEnabled && configForm.wechatQRCode" class="qr-code-item">
              <h5>微信支付</h5>
              <img :src="configForm.wechatQRCode" alt="微信收款码" class="preview-qr-image" />
            </div>
          </div>
          
          <div class="preview-service">
            <h5>联系客服</h5>
            <div v-if="configForm.customerServiceQRCode" class="service-qr">
              <img :src="configForm.customerServiceQRCode" alt="客服微信二维码" class="preview-qr-image" />
            </div>
            <div class="service-info">
              <p v-if="configForm.customerServicePhone">电话：{{ configForm.customerServicePhone }}</p>
              <p v-if="configForm.customerServiceQQ">QQ：{{ configForm.customerServiceQQ }}</p>
            </div>
            <p class="service-tip">{{ configForm.serviceTip || '如有问题请联系客服' }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 支付配置管理页面
 * 支持支付宝、微信收款码配置，客服联系方式配置
 * 集成后端API，实现完整的支付配置功能
 */

import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Service, Document, Plus } from '@element-plus/icons-vue'
import { get, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'

// 响应式数据
const saving = ref(false)
const userStore = useUserStore()

// 表单数据
const configForm = reactive({
  alipayQRCode: '',
  wechatQRCode: '',
  customerServiceQRCode: '',
  customerServicePhone: '',
  customerServiceQQ: '',
  alipayEnabled: true,
  wechatEnabled: true,
  paymentTip: '',
  serviceTip: '',
  isActive: true
})

// 表单验证规则
const configRules = {
  paymentTip: [
    { required: true, message: '请输入支付提示文案', trigger: 'blur' }
  ],
  serviceTip: [
    { required: true, message: '请输入客服提示文案', trigger: 'blur' }
  ]
}

// 上传配置
const uploadAction = computed(() => `${API_ROUTES.FILE_UPLOAD_IMAGE}`)
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))

// 方法
/**
 * 加载支付配置
 */
const loadPaymentConfig = async () => {
  try {
    const response = await get(API_ROUTES.PAYMENT_CONFIG)
    if (response.code === 200) {
      Object.assign(configForm, response.data)
    } else {
      throw new Error(response.message || '获取支付配置失败')
    }
  } catch (error) {
    console.error('获取支付配置失败:', error)
    ElMessage.error('获取支付配置失败')
  }
}

/**
 * 保存支付配置
 */
const saveConfig = async () => {
  try {
    saving.value = true
    
    const response = await post(API_ROUTES.PAYMENT_CONFIG_UPDATE, configForm)
    
    if (response.code === 200) {
      ElMessage.success('配置保存成功')
    } else {
      throw new Error(response.message || '保存配置失败')
    }
  } catch (error) {
    console.error('保存支付配置失败:', error)
    ElMessage.error('保存支付配置失败')
  } finally {
    saving.value = false
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  loadPaymentConfig()
}

/**
 * 上传前验证
 */
const beforeUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

/**
 * 支付宝二维码上传成功
 */
const handleAlipayUploadSuccess = (response: any) => {
  if (response.code === 200) {
    configForm.alipayQRCode = response.data.url
    ElMessage.success('支付宝收款码上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

/**
 * 微信二维码上传成功
 */
const handleWechatUploadSuccess = (response: any) => {
  if (response.code === 200) {
    configForm.wechatQRCode = response.data.url
    ElMessage.success('微信收款码上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

/**
 * 客服二维码上传成功
 */
const handleServiceUploadSuccess = (response: any) => {
  if (response.code === 200) {
    configForm.customerServiceQRCode = response.data.url
    ElMessage.success('客服二维码上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

/**
 * 上传失败处理
 */
const handleUploadError = (error: any) => {
  console.error('上传失败:', error)
  ElMessage.error('上传失败，请重试')
}

// 生命周期
onMounted(() => {
  loadPaymentConfig()
})
</script>

<style scoped>
.payment-config {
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

.config-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.config-form {
  max-width: 800px;
}

.payment-group {
  margin-bottom: 40px;
  padding: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  background: #fafafa;
}

.group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.qr-upload-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.qr-uploader {
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}

.qr-uploader:hover {
  border-color: #409eff;
}

.qr-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 178px;
  height: 178px;
  text-align: center;
  line-height: 178px;
}

.qr-image {
  width: 178px;
  height: 178px;
  object-fit: cover;
  border-radius: 4px;
}

.upload-tip {
  font-size: 14px;
  color: #666;
  text-align: center;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.preview-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.preview-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px 0;
}

.preview-content {
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 20px;
  background: #fafafa;
}

.payment-preview {
  max-width: 600px;
  margin: 0 auto;
}

.preview-header {
  text-align: center;
  margin-bottom: 24px;
}

.preview-header h4 {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.preview-tip {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.preview-qr-codes {
  display: flex;
  justify-content: space-around;
  margin-bottom: 24px;
  gap: 20px;
}

.qr-code-item {
  text-align: center;
}

.qr-code-item h5 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0 0 12px 0;
}

.preview-qr-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
}

.preview-service {
  text-align: center;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.preview-service h5 {
  font-size: 16px;
  font-weight: 500;
  color: #333;
  margin: 0 0 12px 0;
}

.service-qr {
  margin-bottom: 12px;
}

.service-info {
  margin-bottom: 8px;
}

.service-info p {
  font-size: 14px;
  color: #666;
  margin: 4px 0;
}

.service-tip {
  font-size: 12px;
  color: #999;
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .payment-config {
    padding: 10px;
  }
  
  .config-form {
    max-width: 100%;
  }
  
  .payment-group {
    padding: 16px;
  }
  
  .preview-qr-codes {
    flex-direction: column;
    align-items: center;
  }
  
  .page-title {
    font-size: 24px;
  }
}
</style> 