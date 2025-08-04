<template>
  <div class="shop-page">
    <!-- 页面头部 -->
    <div class="shop-header">
      <div class="header-content">
        <h1>商品商城</h1>
        <p>精选优质印刷服务，满足您的各种需求</p>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 左侧分类树 -->
      <div class="category-sidebar">
        <div class="sidebar-header">
          <h3>商品分类</h3>
          <el-button 
            type="text" 
            size="small"
            @click="toggleCategoryTree"
          >
            {{ categoryTreeCollapsed ? '展开' : '收起' }}
          </el-button>
        </div>
        
        <div class="category-tree" :class="{ 'collapsed': categoryTreeCollapsed }">
          <el-tree
            :data="categoryTreeData"
            :props="categoryTreeProps"
            :default-expand-all="!categoryTreeCollapsed"
            @node-click="handleCategorySelect"
            class="category-tree-component"
          >
            <template #default="{ node, data }">
              <span 
                class="category-node"
                :class="{ 'selected': selectedCategory === data.GoodCategory }"
              >
                {{ data.GoodCategory }}
              </span>
            </template>
          </el-tree>
        </div>
      </div>

      <!-- 右侧商品区域 -->
      <div class="products-main">
        <!-- 排序和搜索 -->
        <div class="products-header">
          <div class="sort-filter">
            <el-select v-model="sortBy" placeholder="排序方式" @change="handleSort">
              <el-option label="默认排序" value="default" />
              <el-option label="价格从低到高" value="price-asc" />
              <el-option label="价格从高到低" value="price-desc" />
              <el-option label="销量从高到低" value="sales-desc" />
              <el-option label="最新上架" value="newest" />
            </el-select>
          </div>
          
          <div class="search-filter">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索商品"
              clearable
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>

        <!-- 商品列表 -->
        <div class="products-section">
          <div v-if="loading" class="loading-container">
            <el-skeleton :rows="3" animated />
            <el-skeleton :rows="3" animated />
            <el-skeleton :rows="3" animated />
          </div>
          
          <div v-else-if="filteredProducts.length === 0" class="empty-container">
            <el-empty description="暂无商品" />
          </div>
          
          <div v-else class="products-grid">
            <div
              v-for="product in filteredProducts"
              :key="product.recordID"
              class="product-card"
              @click="viewProduct(product)"
            >
              <div class="product-image">
                <img :src="product.carouselImages ? JSON.parse(product.carouselImages)[0] : '@/assets/Header/1.jpg'" :alt="product.productName" />
              </div>
              
              <div class="product-info">
                <h3 class="product-name">{{ product.productName || '未设置商品名称' }}</h3>
                <p class="product-description">{{ product.description || '暂无描述' }}</p>
                
                <div class="product-specs">
                  <span class="spec-item">
                    <el-icon><Box /></el-icon>
                    {{ product.goodCategory || '未分类' }}
                  </span>
                  <span class="spec-item">
                    <el-icon><Star /></el-icon>
                    销量 {{ product.sales || 0 }}
                  </span>
                </div>
                
                <div class="product-price">
                  <span class="current-price">¥{{ product.basePrice || 0 }}</span>
                </div>
                
                <div class="product-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click.stop="viewProduct(product)"
                  >
                    查看详情
                  </el-button>
                  <el-button
                    type="success"
                    size="small"
                    @click.stop="addToCart(product)"
                  >
                    立即购买
                  </el-button>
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
            :page-sizes="[12, 24, 36, 48]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 购物车悬浮按钮 -->
    <div class="cart-fab" @click="viewCart">
      <el-badge :value="cartCount" :hidden="cartCount === 0">
        <el-button type="primary" circle size="large">
          <el-icon><ShoppingCart /></el-icon>
        </el-button>
      </el-badge>
    </div>

    <!-- 商品详情弹窗 -->
    <el-dialog
      v-model="showProductDialog"
      :title="selectedProduct?.productName"
      width="800px"
      class="product-dialog"
    >
      <div v-if="selectedProduct" class="product-detail">
        <div class="product-images">
          <el-carousel height="300px" indicator-position="outside">
            <el-carousel-item v-for="(image, index) in (selectedProduct.carouselImages ? JSON.parse(selectedProduct.carouselImages) : [])" :key="index">
              <img :src="image" :alt="selectedProduct.productName" />
            </el-carousel-item>
          </el-carousel>
        </div>
        
        <div class="product-detail-info">
          <h2>{{ selectedProduct.productName }}</h2>
          <p class="product-detail-description">{{ selectedProduct.description }}</p>
          
          <div class="product-detail-category">
            <span class="category-label">分类：</span>
            <span class="category-value">{{ selectedProduct.goodCategory || '未分类' }}</span>
          </div>
          
          <div class="product-detail-price">
            <span class="current-price">¥{{ selectedProduct.basePrice }}</span>
          </div>
          
          <div class="product-quantity">
            <label>数量：</label>
            <el-input-number
              v-model="productQuantity"
              :min="1"
              :max="999"
              size="large"
            />
          </div>
          
          <div class="product-actions-detail">
            <el-button type="primary" size="large" @click="addToCart(selectedProduct)">
              加入购物车
            </el-button>
            <el-button type="success" size="large" @click="buyNow(selectedProduct)">
              立即购买
            </el-button>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 商品商城页面
 * 展示商品列表，支持分类筛选、排序、搜索等功能
 */

import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Box, Star, ShoppingCart, Search } from '@element-plus/icons-vue'
import { get, publicGet } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

// 路由和状态管理
const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const products = ref<any[]>([])
const selectedCategory = ref('all')
const sortBy = ref('default')
const currentPage = ref(1)
const pageSize = ref(12)
const totalItems = ref(0)
const showProductDialog = ref(false)
const selectedProduct = ref<any>(null)
const selectedSpecs = reactive<Record<string, string>>({})
const productQuantity = ref(1)
const cartCount = ref(0)

// 分类数据
const categories = ref<any[]>([])

// 分类树相关
const categoryTreeCollapsed = ref(false)
const categoryTreeData = ref<any[]>([])
const categoryTreeProps = {
  label: 'GoodCategory',
  children: 'Children'
}

// 搜索关键词
const searchKeyword = ref('')

// 定义分类类型
interface CategoryNode {
  RecordID: number
  NumericalOrder: string
  GoodCategory: string
  GoodCategoryParent?: string
  IsHiden: boolean
  CreatedDate?: string
  Children?: CategoryNode[]
}

// 计算属性
const filteredProducts = computed(() => {
  let filtered = products.value
  
  // 分类筛选
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(product => product.goodCategory === selectedCategory.value)
  }

  // 搜索关键词筛选
  if (searchKeyword.value) {
    filtered = filtered.filter(product => 
      product.productName.toLowerCase().includes(searchKeyword.value.toLowerCase()) ||
      product.description.toLowerCase().includes(searchKeyword.value.toLowerCase())
    )
  }
  
  // 排序
  switch (sortBy.value) {
    case 'price-asc':
      filtered = [...filtered].sort((a, b) => a.basePrice - b.basePrice)
      break
    case 'price-desc':
      filtered = [...filtered].sort((a, b) => b.basePrice - a.basePrice)
      break
    case 'sales-desc':
      filtered = [...filtered].sort((a, b) => (b.sales || 0) - (a.sales || 0))
      break
    case 'newest':
      filtered = [...filtered].sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
      break
  }
  
  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(totalItems.value / pageSize.value)
})

/**
 * 加载商品分类
 */
const loadCategories = async () => {
  try {
    // 分类接口需要登录验证，使用get方法
    const response = await get(API_ROUTES.CATEGORIES)
    if (response.code === 200 && response.data) {
      // 将后端返回的层级结构转换为树形数据
      categoryTreeData.value = response.data.map((item: CategoryNode) => {
        if (item.Children && item.Children.length > 0) {
          return {
            ...item,
            Children: item.Children.map((child: CategoryNode) => ({
              ...child,
              label: child.GoodCategory,
              isLeaf: !child.Children || child.Children.length === 0
            }))
          }
        } else {
          return {
            ...item,
            label: item.GoodCategory,
            isLeaf: true
          }
        }
      })
    }
  } catch (error) {
    console.error('获取分类失败:', error)
    // 使用默认分类
    categoryTreeData.value = [
      {
        RecordID: 1,
        NumericalOrder: '1',
        GoodCategory: '印刷品',
        Children: [
          { RecordID: 11, NumericalOrder: '1-1', GoodCategory: '名片印刷' },
          { RecordID: 12, NumericalOrder: '1-2', GoodCategory: '宣传单印刷' }
        ]
      },
      {
        RecordID: 2,
        NumericalOrder: '2',
        GoodCategory: '包装',
        Children: [
          { RecordID: 21, NumericalOrder: '2-1', GoodCategory: '纸盒包装' },
          { RecordID: 22, NumericalOrder: '2-2', GoodCategory: '塑料袋包装' }
        ]
      }
    ]
  }
}

/**
 * 加载商品列表数据
 * 从后端接口获取商品信息，支持分页和分类筛选
 */
const loadProducts = async () => {
  try {
    loading.value = true
    
    // 检查用户是否已登录
    if (!userStore.isLoggedIn) {
      ElMessage.error('请先登录')
      router.push('/login')
      return
    }
    
    // 构建请求参数 - 根据接口文档
    const params: any = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value
    }
    
    // 如果选择了特定分类，添加分类参数
    if (selectedCategory.value !== 'all') {
      params.GoodCategory = selectedCategory.value
    }
    
    console.log('获取商品列表参数:', params)
    console.log('用户登录状态:', userStore.isLoggedIn)
    console.log('Token:', userStore.token)
    
    // 调用后端接口获取商品列表 - 使用get因为商品列表需要登录
    const response = await get(API_ROUTES.PRODUCTS, params)
    
    // 根据接口文档，成功响应code为200
    if (response.code === 200) {
      // 根据后端返回的数据结构，包含items和total
      products.value = response.data?.items || []
      totalItems.value = response.data?.total || 0
    } else {
      ElMessage.error(response.message || '获取商品列表失败')
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    ElMessage.error('获取商品列表失败，请检查网络连接')
  } finally {
    loading.value = false
  }
}

const handleCategorySelect = (node: any) => {
  selectedCategory.value = node.GoodCategory
  currentPage.value = 1
  loadProducts()
}

const toggleCategoryTree = () => {
  categoryTreeCollapsed.value = !categoryTreeCollapsed.value
}

const handleSort = () => {
  // 排序在计算属性中处理，这里只需要触发重新计算
}

const handleSearch = () => {
  currentPage.value = 1
  loadProducts()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadProducts()
}

const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadProducts()
}

const viewProduct = (product: any) => {
  selectedProduct.value = product
  Object.keys(selectedSpecs).forEach(key => delete selectedSpecs[key])
  productQuantity.value = 1
  showProductDialog.value = true
}

const addToCart = (product: any) => {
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
      router.push('/login?redirect=/shop')
    }).catch(() => {
      // 用户选择继续浏览，不做任何跳转
      console.log('用户选择继续浏览，停留在当前页面')
      ElMessage.info('您选择了继续浏览，停留在当前页面')
    })
    return
  }
  
  // 这里可以调用添加到购物车的接口
  ElMessage.success('已添加到购物车')
  cartCount.value++
}

const buyNow = (product: any) => {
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
      router.push('/login?redirect=/shop')
    }).catch(() => {
      // 用户选择继续浏览，不做任何跳转
      console.log('用户选择继续浏览，停留在当前页面')
      ElMessage.info('您选择了继续浏览，停留在当前页面')
    })
    return
  }
  
  // 跳转到订单确认页面
  router.push(`/product/${product.id}`)
}

const viewCart = () => {
  // 跳转到购物车页面
  router.push('/cart')
}

const getTagType = (tag: string) => {
  const tagTypes: Record<string, string> = {
    '热销': 'danger',
    '推荐': 'success',
    '新品': 'warning',
    '限时': 'info'
  }
  return tagTypes[tag] || 'info'
}

// 生命周期
onMounted(() => {
  loadCategories() // 加载分类
  loadProducts() // 加载商品
})
</script>

<style scoped>
.shop-page {
  min-height: 100vh;
  background: #f8f9fa;
  display: flex;
  flex-direction: column;
}

/* 页面头部 */
.shop-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 60px 0;
  text-align: center;
}

.header-content h1 {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 16px 0;
}

.header-content p {
  font-size: 18px;
  margin: 0;
  opacity: 0.9;
}

/* 主要内容区域 */
.main-content {
  display: flex;
  flex: 1;
  background: #f8f9fa;
  padding: 20px 0;
}

/* 左侧分类树 */
.category-sidebar {
  width: 250px;
  background: #fff;
  padding: 20px;
  border-right: 1px solid #e9ecef;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.05);
  transition: width 0.3s ease;
  overflow-y: auto;
  height: calc(100vh - 200px); /* Adjust for header and pagination */
}

.category-sidebar.collapsed {
  width: 60px; /* Collapsed width */
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.category-tree {
  height: 100%;
}

.category-tree-component .el-tree-node__content {
  height: 40px; /* Adjust height for category nodes */
}

.category-node {
  font-size: 14px;
  color: #555;
  padding: 0 8px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.category-node:hover {
  background-color: #f0f7ff;
}

.category-node.selected {
  background-color: #409eff;
  color: white;
  font-weight: bold;
}

/* 右侧商品区域 */
.products-main {
  flex: 1;
  padding: 0 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 排序和搜索 */
.products-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
}

.sort-filter, .search-filter {
  min-width: 200px;
}

.search-filter .el-input {
  width: 250px; /* Adjust input width */
}

/* 商品列表 */
.products-section {
  flex: 1;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  height: calc(100vh - 350px); /* Adjust for header, pagination, and cart fab */
}

.products-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.loading-container {
  display: grid;
  gap: 20px;
}

.empty-container {
  text-align: center;
  padding: 60px 0;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.product-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  cursor: pointer;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.product-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image img {
  transform: scale(1.05);
}

.product-tags {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 8px;
}

.product-info {
  padding: 20px;
}

.product-name {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px 0;
  color: #333;
  line-height: 1.4;
}

.product-description {
  color: #666;
  font-size: 14px;
  margin: 0 0 16px 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-specs {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.spec-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.spec-item .el-icon {
  font-size: 14px;
}

.product-price {
  margin-bottom: 16px;
}

.current-price {
  font-size: 20px;
  font-weight: 700;
  color: #e74c3c;
}

.original-price {
  font-size: 14px;
  color: #999;
  text-decoration: line-through;
  margin-left: 8px;
}

.product-actions {
  display: flex;
  gap: 8px;
}

.product-actions .el-button {
  flex: 1;
}

/* 分页 */
.pagination-section {
  background: white;
  padding: 20px 0;
  text-align: center;
}

/* 购物车悬浮按钮 */
.cart-fab {
  position: fixed;
  bottom: 100px; /* 调整位置，避免与客服联系方式冲突 */
  right: 30px;
  z-index: 999;
}

.cart-fab .el-button {
  width: 60px;
  height: 60px;
  font-size: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.cart-fab .el-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

/* 商品详情弹窗 */
.product-dialog {
  border-radius: 12px;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

.product-images {
  border-radius: 8px;
  overflow: hidden;
}

.product-images img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-detail-info h2 {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #333;
}

.product-detail-description {
  color: #666;
  line-height: 1.6;
  margin: 0 0 20px 0;
}

.product-detail-category {
  margin: 12px 0;
  padding: 8px 12px;
  background-color: #f8f9fa;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.category-label {
  font-weight: 600;
  color: #495057;
  font-size: 14px;
}

.category-value {
  color: #007bff;
  font-weight: 500;
  font-size: 14px;
}

.product-detail-price {
  margin-bottom: 24px;
}

.product-specs-detail {
  margin-bottom: 24px;
}

.product-specs-detail h4 {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 16px 0;
  color: #333;
}

.spec-group {
  margin-bottom: 16px;
}

.spec-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.product-quantity {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.product-quantity label {
  font-weight: 500;
  color: #333;
}

.stock-info {
  font-size: 14px;
  color: #666;
}

.product-actions-detail {
  display: flex;
  gap: 12px;
}

.product-actions-detail .el-button {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 992px) {
  .main-content {
    flex-direction: column;
  }

  .category-sidebar {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #e9ecef;
    padding: 10px;
    height: auto;
  }

  .category-sidebar.collapsed {
    width: 100%;
  }

  .products-main {
    padding: 0 10px;
  }

  .products-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .sort-filter, .search-filter {
    width: 100%;
  }

  .search-filter .el-input {
    width: 100%;
  }

  .products-grid {
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
  }
  
  .product-detail {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .cart-fab {
    bottom: 20px;
    right: 20px;
  }
}

@media (max-width: 768px) {
  .cart-fab {
    bottom: 80px;
    right: 20px;
  }
  
  .cart-fab .el-button {
    width: 50px;
    height: 50px;
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .shop-header {
    padding: 40px 0;
  }
  
  .header-content h1 {
    font-size: 28px;
  }
  
  .header-content p {
    font-size: 16px;
  }
  
  .products-grid {
    grid-template-columns: 1fr;
  }
  
  .product-actions {
    flex-direction: column;
  }
}
</style>