<template>
  <div class="user-guide-container">
    <div class="page-header">
      <h1>用户须知</h1>
      <p>了解我们的服务流程和注意事项</p>
    </div>

    <!-- 分类筛选 -->
    <div class="filter-section">
      <el-select v-model="selectedCategory" placeholder="选择分类" @change="loadUserGuides">
        <el-option label="全部" value="" />
        <el-option
          v-for="category in categories"
          :key="category"
          :label="category"
          :value="category"
        />
      </el-select>
    </div>

    <!-- 用户须知列表 -->
    <div class="guide-list">
      <div
        v-for="guide in userGuides"
        :key="guide.recordID"
        class="guide-item"
        @click="viewGuideDetail(guide)"
      >
        <div class="guide-header">
          <h3 class="guide-title">{{ guide.title }}</h3>
          <span v-if="guide.category" class="guide-category">{{ guide.category }}</span>
        </div>
        <p class="guide-content">{{ guide.content }}</p>
        <div class="guide-footer">
          <span class="guide-date">{{ formatDate(guide.createdDate) }}</span>
          <el-button type="primary" size="small" @click.stop="viewGuideDetail(guide)">
            查看详情
          </el-button>
        </div>
      </div>
    </div>

    <!-- 分页 -->
    <div class="pagination-section">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="selectedGuide?.title"
      width="60%"
      class="guide-detail-dialog"
    >
      <div v-if="selectedGuide" class="guide-detail">
        <div class="detail-header">
          <h3>{{ selectedGuide.title }}</h3>
          <span v-if="selectedGuide.category" class="category-tag">{{ selectedGuide.category }}</span>
        </div>
        <div class="detail-content" v-html="selectedGuide.content"></div>
        <div class="detail-footer">
          <span class="detail-date">发布时间：{{ formatDate(selectedGuide.createdDate) }}</span>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { get } from '@/utils/request'
import { ElMessage } from 'element-plus'

// 定义用户须知类型
interface UserGuide {
  recordID: number
  title: string
  content: string
  category?: string
  createdDate: string
  isActive: boolean
  sortOrder?: number
}

// 响应式数据
const userGuides = ref<UserGuide[]>([])
const categories = ref<string[]>([])
const selectedCategory = ref('')
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const loading = ref(false)
const detailVisible = ref(false)
const selectedGuide = ref<UserGuide | null>(null)

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

// 加载用户须知列表
const loadUserGuides = async () => {
  try {
    loading.value = true
    const params: any = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value
    }
    
    if (selectedCategory.value) {
      params.category = selectedCategory.value
    }
    
    const response = await get('/userguide/list', params)
    if (response.code === 200) {
      userGuides.value = response.data.items || []
      total.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取用户须知失败')
    }
  } catch (error) {
    console.error('获取用户须知失败:', error)
    ElMessage.error('获取用户须知失败')
  } finally {
    loading.value = false
  }
}

// 加载分类列表
const loadCategories = async () => {
  try {
    const response = await get('/userguide/categories')
    if (response.code === 200) {
      categories.value = response.data || []
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

// 查看详情
const viewGuideDetail = async (guide: UserGuide) => {
  try {
    const response = await get(`/userguide/detail/${guide.recordID}`)
    if (response.code === 200) {
      selectedGuide.value = response.data
      detailVisible.value = true
    } else {
      ElMessage.error(response.message || '获取详情失败')
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    ElMessage.error('获取详情失败')
  }
}

// 分页处理
const handleSizeChange = (val: number) => {
  pageSize.value = val
  currentPage.value = 1
  loadUserGuides()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadUserGuides()
}

// 生命周期
onMounted(() => {
  loadUserGuides()
  loadCategories()
})
</script>

<style scoped>
.user-guide-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  font-size: 36px;
  color: #333;
  margin-bottom: 10px;
}

.page-header p {
  font-size: 16px;
  color: #666;
}

.filter-section {
  margin-bottom: 30px;
  display: flex;
  justify-content: center;
}

.guide-list {
  display: grid;
  gap: 20px;
  margin-bottom: 40px;
}

.guide-item {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  border-left: 4px solid #667eea;
}

.guide-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.guide-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.guide-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.guide-category {
  background: #667eea;
  color: white;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
}

.guide-content {
  color: #666;
  line-height: 1.6;
  margin-bottom: 16px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.guide-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.guide-date {
  color: #999;
  font-size: 14px;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

/* 详情弹窗样式 */
.guide-detail-dialog :deep(.el-dialog__body) {
  padding: 20px;
}

.guide-detail {
  max-height: 60vh;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.detail-header h3 {
  font-size: 24px;
  color: #333;
  margin: 0;
}

.category-tag {
  background: #667eea;
  color: white;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
}

.detail-content {
  line-height: 1.8;
  color: #333;
  margin-bottom: 20px;
}

.detail-footer {
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.detail-date {
  color: #999;
  font-size: 14px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-guide-container {
    padding: 15px;
  }
  
  .page-header h1 {
    font-size: 28px;
  }
  
  .guide-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .guide-footer {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
}
</style> 