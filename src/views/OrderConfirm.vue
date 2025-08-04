<template>
  <div class="order-confirm-page">
    <div class="container">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/shop' }">商品商城</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: `/product/${productId}` }">商品详情</el-breadcrumb-item>
        <el-breadcrumb-item>确认订单</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 订单确认表单 -->
      <div class="order-form" v-loading="loading">
        <el-form ref="orderFormRef" :model="orderForm" :rules="orderRules" label-width="120px">
          <!-- 商品信息 -->
          <div class="section">
            <h3 class="section-title">商品信息</h3>
            <div class="product-info">
              <div class="product-image">
                <el-image :src="product.image" fit="cover" />
              </div>
              <div class="product-details">
                <h4>{{ product.name }}</h4>
                <p class="product-specs">
                  <span v-for="(value, key) in selectedOptions" :key="key" class="spec-item">
                    {{ getOptionLabel(String(key), String(value)) }}
                  </span>
                </p>
                <div class="product-price">
                  <span class="price">¥{{ price }}</span>
                  <span class="quantity">× {{ quantity }}</span>
                  <span class="total">小计：¥{{ subtotal }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 收货地址 -->
          <div class="section">
            <h3 class="section-title">收货地址</h3>
            <div class="address-section">
              <div v-if="addresses.length > 0" class="address-list">
                <el-radio-group v-model="selectedAddressId">
                  <div 
                    v-for="address in addresses" 
                    :key="address.id" 
                    class="address-item"
                    :class="{ selected: selectedAddressId === String(address.id) }"
                  >
                    <el-radio :label="String(address.id)">
                      <div class="address-content">
                        <div class="address-header">
                          <span class="receiver-name">{{ address.receiverName }}</span>
                          <span class="receiver-phone">{{ address.receiverPhone }}</span>
                          <el-tag v-if="address.isDefault" size="small" type="primary">默认</el-tag>
                        </div>
                        <div class="address-detail">
                          {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detailAddress }}
                        </div>
                      </div>
                    </el-radio>
                  </div>
                </el-radio-group>
              </div>
              
              <div class="address-actions">
                <el-button type="primary" @click="showAddressDialog = true">
                  <el-icon><Plus /></el-icon>
                  添加新地址
                </el-button>
                <el-button @click="manageAddresses">
                  管理地址
                </el-button>
              </div>
            </div>
          </div>

          <!-- 文件上传 -->
          <div class="section">
            <h3 class="section-title">设计文件</h3>
            <div class="file-upload-section">
              <el-upload
                ref="uploadRef"
                :action="uploadAction"
                :headers="uploadHeaders"
                :data="uploadData"
                :before-upload="beforeUpload"
                :on-success="onUploadSuccess"
                :on-error="onUploadError"
                :file-list="fileList"
                multiple
                drag
                accept=".jpg,.jpeg,.png,.gif,.pdf,.zip,.rar,.7z"
              >
                <el-icon class="el-icon--upload"><upload-filled /></el-icon>
                <div class="el-upload__text">
                  将文件拖到此处，或<em>点击上传</em>
                </div>
                <template #tip>
                  <div class="el-upload__tip">
                    支持jpg/png/gif/pdf/zip/rar/7z格式，单个文件不超过100MB
                  </div>
                </template>
              </el-upload>
            </div>
          </div>

          <!-- 订单备注 -->
          <div class="section">
            <h3 class="section-title">订单备注</h3>
            <el-form-item prop="remark">
              <el-input
                v-model="orderForm.remark"
                type="textarea"
                :rows="3"
                placeholder="请输入订单备注信息（可选）"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
          </div>

          <!-- 订单金额 -->
          <div class="section">
            <h3 class="section-title">订单金额</h3>
            <div class="price-breakdown">
              <div class="price-item">
                <span class="label">商品金额：</span>
                <span class="value">¥{{ subtotal }}</span>
              </div>
              <div class="price-item">
                <span class="label">运费：</span>
                <span class="value">¥{{ shippingFee }}</span>
              </div>
              <div class="price-item total">
                <span class="label">订单总额：</span>
                <span class="value">¥{{ totalAmount }}</span>
              </div>
            </div>
          </div>

          <!-- 提交按钮 -->
          <div class="submit-section">
            <el-button @click="goBack">返回</el-button>
            <el-button type="primary" @click="submitOrder" :loading="submitting">
              提交订单
            </el-button>
          </div>
        </el-form>
      </div>
    </div>

    <!-- 地址管理对话框 -->
    <el-dialog v-model="showAddressDialog" title="添加收货地址" width="600px">
      <el-form ref="addressFormRef" :model="addressForm" :rules="addressRules" label-width="100px">
        <el-form-item label="收货人" prop="receiverName">
          <el-input v-model="addressForm.receiverName" placeholder="请输入收货人姓名" />
        </el-form-item>
        <el-form-item label="联系电话" prop="receiverPhone">
          <el-input v-model="addressForm.receiverPhone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="addressForm.region"
            :options="regionOptions"
            placeholder="请选择所在地区"
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input
            v-model="addressForm.detailAddress"
            type="textarea"
            :rows="3"
            placeholder="请输入详细地址"
          />
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="addressForm.isDefault">设为默认地址</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddressDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAddress">保存地址</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 订单确认页面
 * 支持地址选择、文件上传、订单预览、提交订单等功能
 * 集成后端API，实现完整的订单创建流程
 */

import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, UploadFilled } from '@element-plus/icons-vue'
import { get, post, upload } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const submitting = ref(false)
const showAddressDialog = ref(false)

// 商品信息
const productId = ref(route.query.productId as string)
const quantity = ref(parseInt(route.query.quantity as string) || 1)
const price = ref(parseFloat(route.query.price as string) || 0)
const selectedOptions = ref(JSON.parse(route.query.options as string || '{}'))

// 商品数据
const product = reactive({
  id: '',
  name: '',
  image: '',
  category: '',
  description: ''
})

// 地址数据
const addresses = ref<any[]>([])
const selectedAddressId = ref('')

// 文件上传
const fileList = ref<any[]>([])
const uploadAction = `${API_ROUTES.UPLOAD_FILE}`
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))
const uploadData = reactive({
  type: 'order'
})

// 表单数据
const orderForm = reactive({
  remark: ''
})

const addressForm = reactive({
  receiverName: '',
  receiverPhone: '',
  region: [] as string[],
  detailAddress: '',
  isDefault: false
})

// 表单验证规则
const orderRules = {
  remark: [
    { max: 500, message: '备注信息不能超过500个字符', trigger: 'blur' }
  ]
}

const addressRules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  region: [
    { required: true, message: '请选择所在地区', trigger: 'change' }
  ],
  detailAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' }
  ]
}

// 地区选项（简化版）
const regionOptions = ref([
  {
    value: 'shanghai',
    label: '上海市',
    children: [
      {
        value: 'pudong',
        label: '浦东新区'
      }
    ]
  }
])

// 计算属性
const subtotal = computed(() => {
  return (price.value * quantity.value).toFixed(2)
})

const shippingFee = computed(() => {
  // 根据地址和商品计算运费
  return 0.00
})

const totalAmount = computed(() => {
  return (parseFloat(subtotal.value) + parseFloat(String(shippingFee.value))).toFixed(2)
})

// 方法
/**
 * 加载商品信息
 */
const loadProductInfo = async () => {
  try {
    const response = await get(`${API_ROUTES.PRODUCT_DETAIL}/${productId.value}`)
    if (response.code === 200) {
      Object.assign(product, response.data)
    }
  } catch (error) {
    console.error('获取商品信息失败:', error)
    ElMessage.error('获取商品信息失败')
  }
}

/**
 * 加载用户地址列表
 */
const loadAddresses = async () => {
  try {
    const response = await get(API_ROUTES.ADDRESSES)
    if (response.code === 200) {
      addresses.value = response.data || []
      // 选择默认地址
      const defaultAddress = addresses.value.find(addr => addr.isDefault)
      if (defaultAddress) {
        selectedAddressId.value = defaultAddress.id
      } else if (addresses.value.length > 0) {
        selectedAddressId.value = addresses.value[0].id
      }
    }
  } catch (error) {
    console.error('获取地址列表失败:', error)
    ElMessage.error('获取地址列表失败')
  }
}

/**
 * 获取选项标签
 */
const getOptionLabel = (optionId: string, valueId: string | number) => {
  // 这里应该根据实际的选项数据返回标签
  return `${optionId}: ${valueId}`
}

/**
 * 文件上传前验证
 */
const beforeUpload = (file: File) => {
  const isValidType = /\.(jpg|jpeg|png|gif|pdf|zip|rar|7z)$/i.test(file.name)
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isValidType) {
    ElMessage.error('只能上传jpg/png/gif/pdf/zip/rar/7z格式的文件!')
    return false
  }
  if (!isLt100M) {
    ElMessage.error('文件大小不能超过100MB!')
    return false
  }
  return true
}

/**
 * 文件上传成功
 */
const onUploadSuccess = (response: any, file: any) => {
  if (response.code === 200) {
    ElMessage.success('文件上传成功')
    fileList.value.push(file)
  } else {
    ElMessage.error(response.message || '文件上传失败')
  }
}

/**
 * 文件上传失败
 */
const onUploadError = (error: any) => {
  console.error('文件上传失败:', error)
  ElMessage.error('文件上传失败')
}

/**
 * 管理地址
 */
const manageAddresses = () => {
  router.push('/address')
}

/**
 * 保存地址
 */
const saveAddress = async () => {
  try {
    const addressData = {
      receiverName: addressForm.receiverName,
      receiverPhone: addressForm.receiverPhone,
      province: addressForm.region[0],
      city: addressForm.region[1],
      district: addressForm.region[2],
      detailAddress: addressForm.detailAddress,
      isDefault: addressForm.isDefault
    }

    const response = await post(API_ROUTES.CREATE_ADDRESS, addressData)
    if (response.code === 200) {
      ElMessage.success('地址保存成功')
      showAddressDialog.value = false
      await loadAddresses()
      // 重置表单
      Object.assign(addressForm, {
        receiverName: '',
        receiverPhone: '',
        region: [],
        detailAddress: '',
        isDefault: false
      })
    }
  } catch (error) {
    console.error('保存地址失败:', error)
    ElMessage.error('保存地址失败')
  }
}

/**
 * 提交订单
 */
const submitOrder = async () => {
  try {
    // 验证地址选择
    if (!selectedAddressId.value) {
      ElMessage.warning('请选择收货地址')
      return
    }

    submitting.value = true

    // 构建订单数据
    const orderData = {
      productId: productId.value,
      quantity: quantity.value,
      options: selectedOptions.value,
      price: price.value,
      totalAmount: parseFloat(totalAmount.value),
      addressId: selectedAddressId.value,
      remark: orderForm.remark,
      files: fileList.value.map(file => file.response?.data?.url || file.url)
    }

    // 调用创建订单接口
    const response = await post(API_ROUTES.ORDER_CREATE, orderData)
    if (response.code === 200) {
      ElMessage.success('订单创建成功')
      // 跳转到支付页面
      router.push({
        path: '/payment',
        query: { orderId: response.data.orderId }
      })
    } else {
      throw new Error(response.message || '订单创建失败')
    }
  } catch (error) {
    console.error('提交订单失败:', error)
    ElMessage.error('提交订单失败')
  } finally {
    submitting.value = false
  }
}

/**
 * 返回上一页
 */
const goBack = () => {
  router.back()
}

// 生命周期
onMounted(() => {
  loadProductInfo()
  loadAddresses()
})
</script>

<style scoped>
.order-confirm-page {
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

.order-form {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.section {
  padding: 24px;
  border-bottom: 1px solid #f0f0f0;
}

.section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.product-info {
  display: flex;
  gap: 16px;
  align-items: center;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  overflow: hidden;
}

.product-image .el-image {
  width: 100%;
  height: 100%;
}

.product-details {
  flex: 1;
}

.product-details h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.product-specs {
  margin: 8px 0;
}

.spec-item {
  display: inline-block;
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
  margin-right: 8px;
}

.product-price {
  display: flex;
  align-items: center;
  gap: 12px;
}

.price {
  font-size: 18px;
  font-weight: 600;
  color: #e74c3c;
}

.quantity {
  color: #666;
}

.total {
  font-size: 16px;
  font-weight: 600;
  color: #e74c3c;
}

.address-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.address-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.address-item:hover {
  border-color: #409eff;
}

.address-item.selected {
  border-color: #409eff;
  background: #f0f8ff;
}

.address-content {
  margin-left: 8px;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.receiver-name {
  font-weight: 600;
  color: #333;
}

.receiver-phone {
  color: #666;
}

.address-detail {
  color: #666;
  line-height: 1.4;
}

.address-actions {
  display: flex;
  gap: 12px;
}

.file-upload-section {
  padding: 20px;
  border: 2px dashed #d9d9d9;
  border-radius: 8px;
  text-align: center;
}

.file-upload-section:hover {
  border-color: #409eff;
}

.price-breakdown {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.price-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price-item.total {
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
  font-size: 18px;
  font-weight: 600;
  color: #e74c3c;
}

.submit-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  background: #f8f9fa;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .container {
    padding: 0 10px;
  }
  
  .section {
    padding: 16px;
  }
  
  .product-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .submit-section {
    flex-direction: column;
    gap: 12px;
  }
}
</style> 