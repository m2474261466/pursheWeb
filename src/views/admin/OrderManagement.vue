<template>
  <div class="order-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">订单管理</h1>
      <p class="page-subtitle">管理系统订单，包括订单状态、发货、退款等操作</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索订单号、客户姓名、手机号"
          clearable
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="待支付" value="0" />
          <el-option label="待确认" value="1" />
          <el-option label="待发货" value="2" />
          <el-option label="已发货" value="3" />
          <el-option label="已完成" value="4" />
        </el-select>
        
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 250px"
        />
        
        <el-button type="primary" @click="handleSearch">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        
        <el-button @click="resetSearch">
          <el-icon><Refresh /></el-icon>
          重置
        </el-button>
      </div>
    </div>

    <!-- 订单列表 -->
    <div class="order-table-section">
      <div class="table-header">
        <div class="table-title">
          <h3>订单列表</h3>
          <span class="total-count">共 {{ totalCount }} 个订单</span>
        </div>
        <div class="table-actions">
          <el-button type="success" @click="handleBatchConfirm" :disabled="selectedOrders.length === 0">
            <el-icon><Check /></el-icon>
            批量确认
          </el-button>
          <el-button type="primary" @click="handleBatchShip" :disabled="selectedOrders.length === 0">
            <el-icon><Van /></el-icon>
            批量发货
          </el-button>
          <el-button type="danger" @click="handleBatchCancel" :disabled="selectedOrders.length === 0">
            <el-icon><Close /></el-icon>
            批量取消
          </el-button>
        </div>
      </div>

      <el-table
        :data="orders"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="orderNumber" label="订单号" width="150" />
        
        <el-table-column prop="customerInfo" label="客户信息" min-width="150">
          <template #default="scope">
            <div class="customer-info">
              <div class="customer-name">{{ scope.row.customerName }}</div>
              <div class="customer-phone">{{ scope.row.customerPhone }}</div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="productInfo" label="商品信息" min-width="200">
          <template #default="scope">
            <div class="product-info">
              <el-image 
                :src="scope.row.productImage" 
                :preview-src-list="[scope.row.productImage]"
                fit="cover"
                class="product-image"
              />
              <div class="product-details">
                <div class="product-name">{{ scope.row.productName }}</div>
                <div class="product-spec">{{ scope.row.productSpec }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="quantity" label="数量" width="80" />
        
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
        
        <el-table-column prop="createTime" label="下单时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewOrder(scope.row)">查看</el-button>
            <el-button 
              v-if="scope.row.status === 1" 
              size="small" 
              type="success" 
              @click="confirmOrder(scope.row)"
            >
              确认
            </el-button>
            <el-button 
              v-if="scope.row.status === 2" 
              size="small" 
              type="primary" 
              @click="shipOrder(scope.row)"
            >
              发货
            </el-button>
            <el-button 
              v-if="scope.row.status < 3" 
              size="small" 
              type="danger" 
              @click="cancelOrder(scope.row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 订单详情对话框 -->
    <el-dialog v-model="showOrderDetail" title="订单详情" width="800px">
      <div v-if="selectedOrder" class="order-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ selectedOrder.orderNumber }}</el-descriptions-item>
            <el-descriptions-item label="订单状态">
              <el-tag :type="getStatusType(selectedOrder.status)">
                {{ getStatusText(selectedOrder.status) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="客户姓名">{{ selectedOrder.customerName }}</el-descriptions-item>
            <el-descriptions-item label="客户电话">{{ selectedOrder.customerPhone }}</el-descriptions-item>
            <el-descriptions-item label="商品名称">{{ selectedOrder.productName }}</el-descriptions-item>
            <el-descriptions-item label="商品规格">{{ selectedOrder.productSpec }}</el-descriptions-item>
            <el-descriptions-item label="数量">{{ selectedOrder.quantity }}</el-descriptions-item>
            <el-descriptions-item label="总金额">¥{{ selectedOrder.totalAmount }}</el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ formatDate(selectedOrder.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="支付时间" v-if="selectedOrder.payTime">
              {{ formatDate(selectedOrder.payTime) }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <h4>收货地址</h4>
          <p>{{ selectedOrder.address }}</p>
        </div>
        
        <div class="detail-section" v-if="selectedOrder.trackingNumber">
          <h4>物流信息</h4>
          <p>快递单号：{{ selectedOrder.trackingNumber }}</p>
          <p>快递公司：{{ selectedOrder.courierCompany }}</p>
        </div>
        
        <div class="detail-section" v-if="selectedOrder.remark">
          <h4>备注</h4>
          <p>{{ selectedOrder.remark }}</p>
        </div>
      </div>
    </el-dialog>

    <!-- 发货对话框 -->
    <el-dialog v-model="showShipDialog" title="订单发货" width="500px">
      <el-form :model="shipForm" label-width="100px">
        <el-form-item label="快递公司" prop="courierCompany">
          <el-select v-model="shipForm.courierCompany" placeholder="请选择快递公司">
            <el-option label="顺丰快递" value="SF" />
            <el-option label="圆通快递" value="YTO" />
            <el-option label="中通快递" value="ZTO" />
            <el-option label="申通快递" value="STO" />
            <el-option label="韵达快递" value="YD" />
            <el-option label="百世快递" value="HTKY" />
            <el-option label="德邦快递" value="DBL" />
            <el-option label="京东物流" value="JD" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="快递单号" prop="trackingNumber">
          <el-input v-model="shipForm.trackingNumber" placeholder="请输入快递单号" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showShipDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmShip" :loading="shipping">确认发货</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 订单管理页面
 * 支持订单列表查看、搜索、筛选、状态管理等功能
 * 集成后端API，实现完整的订单管理功能
 */

import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Check, Van, Close } from '@element-plus/icons-vue'
import { get, post } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

// 响应式数据
const loading = ref(false)
const shipping = ref(false)
const showOrderDetail = ref(false)
const showShipDialog = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')
const dateRange = ref<[string, string] | null>(null)

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 订单数据
const orders = ref<any[]>([])
const selectedOrders = ref<any[]>([])
const selectedOrder = ref<any>(null)

// 发货表单
const shipForm = reactive({
  orderId: '',
  courierCompany: '',
  trackingNumber: ''
})

// 方法
/**
 * 加载订单列表
 */
const loadOrders = async () => {
  try {
    loading.value = true
    
    const params: any = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value
    }
    
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    if (dateRange.value) {
      params.startTime = dateRange.value[0]
      params.endTime = dateRange.value[1]
    }
    
    const response = await get(API_ROUTES.ORDER_LIST, params)
    if (response.code === 200) {
      orders.value = response.data.list || []
      totalCount.value = response.data.total || 0
    } else {
      throw new Error(response.message || '获取订单列表失败')
    }
  } catch (error) {
    console.error('获取订单列表失败:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索订单
 */
const handleSearch = () => {
  currentPage.value = 1
  loadOrders()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  dateRange.value = null
  currentPage.value = 1
  loadOrders()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: any[]) => {
  selectedOrders.value = selection
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadOrders()
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadOrders()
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
 * 查看订单详情
 */
const viewOrder = (order: any) => {
  selectedOrder.value = order
  showOrderDetail.value = true
}

/**
 * 确认订单
 */
const confirmOrder = async (order: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要确认订单 "${order.orderNumber}" 吗？`,
      '确认订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await post(`${API_ROUTES.ORDER_CONFIRM}/${order.id}`)
    if (response.code === 200) {
      ElMessage.success('订单确认成功')
      loadOrders()
    } else {
      throw new Error(response.message || '订单确认失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('订单确认失败:', error)
      ElMessage.error('订单确认失败')
    }
  }
}

/**
 * 发货订单
 */
const shipOrder = (order: any) => {
  shipForm.orderId = order.id
  shipForm.courierCompany = ''
  shipForm.trackingNumber = ''
  showShipDialog.value = true
}

/**
 * 确认发货
 */
const confirmShip = async () => {
  try {
    if (!shipForm.courierCompany || !shipForm.trackingNumber) {
      ElMessage.warning('请填写完整的发货信息')
      return
    }
    
    shipping.value = true
    
    const response = await post(API_ROUTES.ORDER_SHIP, {
      orderId: shipForm.orderId,
      courierCompany: shipForm.courierCompany,
      trackingNumber: shipForm.trackingNumber
    })
    
    if (response.code === 200) {
      ElMessage.success('发货成功')
      showShipDialog.value = false
      loadOrders()
    } else {
      throw new Error(response.message || '发货失败')
    }
  } catch (error) {
    console.error('发货失败:', error)
    ElMessage.error('发货失败')
  } finally {
    shipping.value = false
  }
}

/**
 * 取消订单
 */
const cancelOrder = async (order: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要取消订单 "${order.orderNumber}" 吗？`,
      '取消订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await post(`${API_ROUTES.ORDER_CANCEL}/${order.id}`)
    if (response.code === 200) {
      ElMessage.success('订单取消成功')
      loadOrders()
    } else {
      throw new Error(response.message || '订单取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('订单取消失败:', error)
      ElMessage.error('订单取消失败')
    }
  }
}

/**
 * 批量确认订单
 */
const handleBatchConfirm = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要确认选中的 ${selectedOrders.value.length} 个订单吗？`,
      '批量确认订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const orderIds = selectedOrders.value.map(order => order.id)
    const response = await post(API_ROUTES.ORDER_BATCH_STATUS, {
      orderIds,
      status: 2
    })
    
    if (response.code === 200) {
      ElMessage.success('批量确认成功')
      loadOrders()
    } else {
      throw new Error(response.message || '批量确认失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量确认订单失败:', error)
      ElMessage.error('批量确认订单失败')
    }
  }
}

/**
 * 批量发货
 */
const handleBatchShip = async () => {
  ElMessage.info('请逐个处理发货，确保物流信息准确')
}

/**
 * 批量取消订单
 */
const handleBatchCancel = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要取消选中的 ${selectedOrders.value.length} 个订单吗？`,
      '批量取消订单',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const orderIds = selectedOrders.value.map(order => order.id)
    const response = await post(API_ROUTES.ORDER_BATCH_STATUS, {
      orderIds,
      status: -1
    })
    
    if (response.code === 200) {
      ElMessage.success('批量取消成功')
      loadOrders()
    } else {
      throw new Error(response.message || '批量取消失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量取消订单失败:', error)
      ElMessage.error('批量取消订单失败')
    }
  }
}

/**
 * 格式化日期
 */
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.order-management {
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

.search-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.search-form {
  display: flex;
  gap: 16px;
  align-items: center;
}

.order-table-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.table-title h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.total-count {
  font-size: 14px;
  color: #666;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.customer-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.customer-name {
  font-weight: 500;
  color: #333;
}

.customer-phone {
  font-size: 12px;
  color: #666;
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 50px;
  height: 50px;
  border-radius: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.product-spec {
  font-size: 12px;
  color: #666;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.order-detail {
  padding: 20px 0;
}

.detail-section {
  margin-bottom: 30px;
}

.detail-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .order-management {
    padding: 10px;
  }
  
  .search-form {
    flex-direction: column;
    align-items: stretch;
  }
  
  .table-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .table-actions {
    justify-content: center;
  }
  
  .page-title {
    font-size: 24px;
  }
}
</style>