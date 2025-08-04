<template>
  <div class="product-detail-page">
    <div class="container">
      <!-- 面包屑导航 -->
      <el-breadcrumb separator="/" class="breadcrumb">
        <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
        <el-breadcrumb-item :to="{ path: '/shop' }">商品商城</el-breadcrumb-item>
        <el-breadcrumb-item>{{ product.name }}</el-breadcrumb-item>
      </el-breadcrumb>

      <!-- 商品详情 -->
      <div class="product-detail" v-loading="loading">
        <div class="product-images">
          <el-image
            :src="selectedImage || (product.images && product.images.length > 0 ? product.images[0] : '@/assets/Header/3.jpg')"
            :preview-src-list="product.images || []"
            fit="cover"
            class="main-image"
          />
          <div class="image-thumbnails" v-if="product.images && product.images.length > 1">
            <el-image
              v-for="(image, index) in product.images"
              :key="index"
              :src="image"
              fit="cover"
              class="thumbnail"
              @click="selectedImage = image"
            />
          </div>
        </div>

        <div class="product-info">
          <h1 class="product-title">{{ product.name }}</h1>
          <div class="product-meta">
            <span class="product-category">{{ product.category }}</span>
            <span class="product-sku">SKU: {{ product.id }}</span>
          </div>
          
          <div class="product-description">
            <p>{{ product.description }}</p>
          </div>

          <!-- 规格选择 -->
          <div class="product-options" v-if="productOptions && productOptions.length > 0">
            <h3>规格选择</h3>
            <div class="option-group" v-for="option in getAvailableOptions()" :key="option.optionId">
              <div class="option-label">{{ option.optionName }}</div>
              <div class="option-values">
                <el-radio-group v-model="selectedOptions[option.optionId]" @change="handleOptionChange">
                  <el-radio-button 
                    v-for="value in option.values" 
                    :key="value.valueId"
                    :label="value.valueId"
                    :disabled="!isValueAvailable(option, value)"
                  >
                    {{ value.valueName }}
                    <span v-if="value.priceModifier" class="price-modifier">
                      {{ value.priceModifier > 0 ? '+' : '' }}¥{{ value.priceModifier }}
                    </span>
                  </el-radio-button>
                </el-radio-group>
              </div>
            </div>
          </div>

          <!-- 数量选择 -->
          <div class="quantity-selector">
            <span class="quantity-label">数量：</span>
            <el-input-number
              v-model="quantity"
              :min="1"
              :max="999"
              size="large"
              controls-position="right"
            />
          </div>

          <!-- 价格显示 -->
          <div class="price-section">
            <div class="price-info">
              <span class="price-label">单价：</span>
              <span class="price">¥{{ calculatedPrice }}</span>
            </div>
            <div class="total-info">
              <span class="total-label">总价：</span>
              <span class="total-price">¥{{ totalPrice }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="product-actions">
            <el-button
              type="primary"
              size="large"
              @click="addToCart"
              :loading="addingToCart"
            >
              加入购物车
            </el-button>
            <el-button
              type="danger"
              size="large"
              @click="buyNow"
              :loading="buyingNow"
            >
              立即购买
            </el-button>
          </div>
        </div>
      </div>

      <!-- 商品详情标签页 -->
      <div class="product-tabs">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="商品详情" name="detail">
            <div class="detail-content" v-html="product.detailContent"></div>
          </el-tab-pane>
          
          <el-tab-pane label="规格参数" name="specs">
            <div class="specs-content">
              <el-descriptions :column="2" border>
                <el-descriptions-item 
                  v-for="spec in product.specifications" 
                  :key="spec.name"
                  :label="spec.name"
                >
                  {{ spec.value }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="用户评价" name="reviews">
            <div class="reviews-content">
              <div v-if="reviews.length === 0" class="no-reviews">
                暂无评价
              </div>
              <div v-else class="review-list">
                <div 
                  v-for="review in reviews" 
                  :key="review.id" 
                  class="review-item"
                >
                  <div class="review-header">
                    <span class="reviewer">{{ review.userName }}</span>
                    <span class="review-time">{{ formatDate(review.createTime) }}</span>
                    <el-rate v-model="review.rating" disabled />
                  </div>
                  <div class="review-content">{{ review.content }}</div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 商品详情页面
 * 展示商品详细信息，支持规格选择、价格计算、加入购物车等功能
 * 集成后端API，支持动态价格计算
 */

import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { get, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { useUserStore } from '@/stores/user'

// 路由和状态管理
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const addingToCart = ref(false)
const buyingNow = ref(false)
const activeTab = ref('detail')
const quantity = ref(1)
const selectedImage = ref('')

// 商品数据接口定义
interface Product {
  id: string
  name: string
  sku?: string
  category: string
  description: string
  image: string
  images: string[]
  price: number
  originalPrice?: number
  options: any[]
  specifications: any[]
  detailContent: string
  stock?: number
  sales?: number
  basePrice?: number // Added basePrice to the interface
}

// 商品数据
const product = reactive<Product>({
  id: '',
  name: '',
  category: '',
  description: '',
  image: '',
  images: [],
  price: 0,
  options: [],
  specifications: [],
  detailContent: '',
  basePrice: 0 // Initialize basePrice
})

// 评价数据
const reviews = ref<any[]>([])

// 选中的选项
const selectedOptions = ref<Record<string, string>>({})

// 价格引擎相关
const productOptions = ref<any[]>([])
const optionRelations = ref<any[]>([])

// 计算属性
const calculatedPrice = ref(0)

// 调用后端价格引擎计算价格
const calculatePriceWithEngine = async () => {
  try {
    const productId = route.params.id as string
    const response = await post(API_ROUTES.PRICE_CALCULATION, {
      productId: productId,
      selectedOptions: selectedOptions.value
    })
    
    if (response.code === 200) {
      calculatedPrice.value = response.data.finalPrice
      return response.data.finalPrice
    }
  } catch (error) {
    console.error('价格计算失败:', error)
  }
  
  // 如果API调用失败，使用前端计算
  let basePrice = product.basePrice || 0
  
  // 根据选择的规格调整价格
  if (productOptions.value && productOptions.value.length > 0) {
    productOptions.value.forEach((option: any) => {
      const selectedValueId = selectedOptions.value[option.optionId]
      if (selectedValueId) {
        const selectedValue = option.values?.find((v: any) => v.valueId === selectedValueId)
        if (selectedValue && selectedValue.priceModifier) {
          basePrice += parseFloat(selectedValue.priceModifier) || 0
        }
      }
    })
  }
  
  calculatedPrice.value = basePrice
  return basePrice.toFixed(2)
}

const totalPrice = computed(() => {
  return (calculatedPrice.value * quantity.value).toFixed(2)
})

// 获取可用的选项（根据关联关系过滤）
const getAvailableOptions = () => {
  return productOptions.value.filter(option => {
    // 如果没有父选项，直接显示
    if (!option.parentOptionId) {
      return true
    }
    
    // 如果有父选项，检查父选项是否已选择
    const parentOption = productOptions.value.find(opt => opt.optionId === option.parentOptionId)
    if (!parentOption) {
      return true
    }
    
    const parentValueId = selectedOptions.value[option.optionId]
    if (!parentValueId) {
      return false
    }
    
    const parentValue = parentOption.values?.find((v: any) => v.valueId === parentValueId)
    return parentValue && parentValue.value === option.parentValue
  })
}

// 获取选项的可用值
const getAvailableValues = (option: any) => {
  if (!option.values) {
    return []
  }
  
  // 如果没有关联关系，返回所有值
  if (!option.parentOptionId || !option.parentValue) {
    return option.values
  }
  
  // 根据关联关系过滤值
  return option.values.filter((value: any) => {
    // 这里可以根据具体的业务规则过滤
    // 例如：根据父选项的值来决定子选项的可用值
    return true
  })
}

// 检查值是否可用
const isValueAvailable = (option: any, value: any) => {
  // 这里可以实现更复杂的可用性逻辑
  return true
}

// 处理选项变化
const handleOptionChange = async () => {
  // 当选项变化时，重新计算价格
  await calculatePriceWithEngine()
  console.log('选项变化:', selectedOptions.value)
}

/**
 * 加载商品详情数据
 * 从后端接口获取商品详细信息
 */
const loadProductDetail = async () => {
  try {
    loading.value = true
    const productId = route.params.id as string
    
    // 从接口获取商品详情 - 根据接口文档
    const response = await get(`${API_ROUTES.PRODUCT_DETAIL}/${productId}`)
    
    if (response.code === 200) {
      // 更新商品数据
      Object.assign(product, response.data)
      
      // 加载商品选项和价格关系
      await loadProductOptions(productId)
      
      // 初始化规格选择
      if (productOptions.value && productOptions.value.length > 0) {
        productOptions.value.forEach((option: any) => {
          if (option.values && option.values.length > 0) {
            selectedOptions.value[option.optionId] = option.values[0].valueId
          }
        })
        
        // 初始化后计算价格
        await calculatePriceWithEngine()
      }
      
      // 设置默认图片
      if (product.images && product.images.length > 0) {
        selectedImage.value = product.images[0]
      } else if (product.image) {
        selectedImage.value = product.image
      }
    } else {
      throw new Error(response.message || '获取商品详情失败')
    }
  } catch (error) {
    console.error('获取商品详情失败:', error)
    ElMessage.error('获取商品详情失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载商品选项和价格关系
 */
const loadProductOptions = async (productId: string) => {
  try {
    const response = await get(`${API_ROUTES.PRODUCT_OPTIONS}/${productId}`)
    if (response.code === 200 && response.data) {
      // 处理返回的数据结构 { options, values }
      const { options, values } = response.data
      
      // 将options和values组合成完整的选项数据
      const combinedOptions = options.map((option: any) => {
        const optionValues = values.filter((value: any) => value.optionId === option.optionId)
        return {
          ...option,
          values: optionValues
        }
      })
      
      productOptions.value = combinedOptions
    } else {
      productOptions.value = []
    }
  } catch (error) {
    console.error('获取商品选项失败:', error)
    productOptions.value = []
  }
}

/**
 * 加载商品评价数据
 * 从后端接口获取用户评价信息
 */
const loadReviews = async () => {
  try {
    // 从接口获取评价数据
    const response = await get(`${API_ROUTES.PRODUCT_DETAIL}/${product.id}/reviews`)
    
    if (response.code === 200) {
      reviews.value = response.data.list || []
    } else {
      throw new Error(response.message || '获取评价失败')
    }
  } catch (error) {
    console.error('获取评价失败:', error)
  }
}

/**
 * 选择商品图片
 * @param image 图片URL
 */
const selectImage = (image: string) => {
  selectedImage.value = image
}

/**
 * 添加到购物车
 * 验证用户登录状态和规格选择，然后添加到购物车
 */
const addToCart = async () => {
  try {
    // 检查用户是否已登录
    if (!userStore.isLoggedIn) {
      ElMessageBox.confirm(
        '您还未登录，登录后可以享受更多功能。是否现在登录？',
        '提示',
        {
          confirmButtonText: '立即登录',
          cancelButtonText: '继续浏览',
          type: 'warning',
        }
      ).then(() => {
        router.push('/login?redirect=' + encodeURIComponent(route.fullPath))
      }).catch(() => {
        // 用户选择继续浏览，不做任何跳转
        console.log('用户选择继续浏览，停留在当前页面')
        ElMessage.info('您选择了继续浏览，停留在当前页面')
      })
      return
    }

    addingToCart.value = true
    
    // 验证规格选择
    if (product.options && product.options.length > 0) {
      const unselectedOptions = product.options.filter((option: any) => !selectedOptions.value[option.optionId])
      if (unselectedOptions.length > 0) {
        ElMessage.warning('请选择所有规格')
        return
      }
    }
    
    // 构建购物车项目数据
    const cartItem = {
      productId: product.id,
      quantity: quantity.value,
      options: selectedOptions,
      price: calculatedPrice.value.toString()
    }
    
    // 调用添加到购物车的接口
    // const response = await post(API_ROUTES.ADD_TO_CART, cartItem)
    // if (response.code === 200) {
    //   ElMessage.success('已添加到购物车')
    // } else {
    //   throw new Error(response.message || '添加到购物车失败')
    // }
    
    // 模拟添加到购物车成功
    ElMessage.success('已添加到购物车')
  } catch (error) {
    console.error('添加到购物车失败:', error)
    ElMessage.error('添加到购物车失败')
  } finally {
    addingToCart.value = false
  }
}

/**
 * 立即购买
 * 验证用户登录状态和规格选择，然后跳转到订单确认页面
 */
const buyNow = async () => {
  try {
    // 检查用户是否已登录
    if (!userStore.isLoggedIn) {
      ElMessageBox.confirm(
        '您还未登录，登录后可以享受更多功能。是否现在登录？',
        '提示',
        {
          confirmButtonText: '立即登录',
          cancelButtonText: '继续浏览',
          type: 'warning',
        }
      ).then(() => {
        router.push('/login?redirect=' + encodeURIComponent(route.fullPath))
      }).catch(() => {
        // 用户选择继续浏览，不做任何跳转
        console.log('用户选择继续浏览，停留在当前页面')
        ElMessage.info('您选择了继续浏览，停留在当前页面')
      })
      return
    }

    buyingNow.value = true
    
    // 验证规格选择
    if (product.options && product.options.length > 0) {
      const unselectedOptions = product.options.filter((option: any) => !selectedOptions.value[option.optionId])
      if (unselectedOptions.length > 0) {
        ElMessage.warning('请选择所有规格')
        return
      }
    }
    
    // 构建订单数据
    const orderData = {
      productId: product.id,
      quantity: quantity.value,
      options: selectedOptions.value,
      price: calculatedPrice.value.toString(),
      totalPrice: totalPrice.value.toString()
    }
    
    // 跳转到订单确认页面
    router.push({
      path: '/order/confirm',
      query: { 
        productId: product.id,
        quantity: quantity.value.toString(),
        options: JSON.stringify(selectedOptions.value),
        price: calculatedPrice.value,
        totalPrice: totalPrice.value
      }
    })
  } catch (error) {
    console.error('立即购买失败:', error)
    ElMessage.error('立即购买失败')
  } finally {
    buyingNow.value = false
  }
}

/**
 * 格式化日期
 * @param dateString 日期字符串
 * @returns 格式化后的日期
 */
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadProductDetail()
  loadReviews()
})
</script>

<style scoped>
.product-detail-page {
  padding: 20px 0;
  min-height: 100vh;
  background: #f8f9fa;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.breadcrumb {
  margin-bottom: 20px;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 40px;
}

.product-images {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.main-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
  object-fit: cover;
}

.image-thumbnails {
  display: flex;
  gap: 10px;
  overflow-x: auto;
}

.thumbnail {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.3s ease;
}

.thumbnail:hover {
  border-color: #409eff;
}

.thumbnail.active {
  border-color: #409eff;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.product-title {
  font-size: 28px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.product-meta {
  display: flex;
  gap: 20px;
  font-size: 14px;
  color: #666;
}

.product-category {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
}

.product-sku {
  background: #f0f0f0;
  padding: 4px 8px;
  border-radius: 4px;
}

.product-description {
  color: #666;
  line-height: 1.6;
}

.product-options {
  border-top: 1px solid #f0f0f0;
  padding-top: 20px;
}

.product-options h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.option-group {
  margin-bottom: 20px;
}

.option-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
  display: block;
}

.option-values {
  display: flex;
  gap: 8px;
}

.option-values .el-radio-button {
  display: flex;
  align-items: center;
  gap: 4px;
}

.price-modifier {
  font-size: 12px;
  color: #e74c3c;
  font-weight: 600;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-label {
  font-size: 14px;
  color: #666;
}

.price-section {
  border-top: 1px solid #f0f0f0;
  padding-top: 20px;
}

.price-info,
.total-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.price-label,
.total-label {
  font-size: 14px;
  color: #666;
}

.price {
  font-size: 24px;
  font-weight: 600;
  color: #e74c3c;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
}

.total-price {
  font-size: 28px;
  font-weight: 700;
  color: #e74c3c;
}

.product-actions {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.product-actions .el-button {
  flex: 1;
  height: 48px;
  font-size: 16px;
}

.product-tabs {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.detail-content {
  padding: 20px;
  line-height: 1.8;
  color: #333;
}

.specs-content {
  padding: 20px;
}

.reviews-content {
  padding: 20px;
}

.no-reviews {
  text-align: center;
  color: #999;
  padding: 40px 0;
}

.review-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-item {
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 20px;
}

.review-item:last-child {
  border-bottom: none;
}

.review-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.reviewer {
  font-weight: 600;
  color: #333;
}

.review-time {
  font-size: 12px;
  color: #999;
}

.review-content {
  color: #666;
  line-height: 1.6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .product-detail {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 20px;
  }
  
  .product-title {
    font-size: 24px;
  }
  
  .product-actions {
    flex-direction: column;
  }
  
  .main-image {
    height: 300px;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 0 10px;
  }
  
  .product-detail {
    padding: 16px;
  }
  
  .product-title {
    font-size: 20px;
  }
  
  .price {
    font-size: 20px;
  }
  
  .total-price {
    font-size: 24px;
  }
}
</style> 