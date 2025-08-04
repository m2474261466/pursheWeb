<template>
  <div class="user-guide-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">用户须知管理</h1>
      <p class="page-subtitle">管理用户须知内容，包括发布、编辑、删除等操作</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索须知标题"
          clearable
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select v-model="categoryFilter" placeholder="分类筛选" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option
            v-for="category in categories"
            :key="category"
            :label="category"
            :value="category"
          />
        </el-select>
        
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

    <!-- 用户须知列表 -->
    <div class="guide-table-section">
      <div class="table-header">
        <div class="table-title">
          <h3>用户须知列表</h3>
          <span class="total-count">共 {{ totalCount }} 个须知</span>
        </div>
        <div class="table-actions">
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            添加须知
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedGuides.length === 0">
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        :data="guides"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="recordID" label="ID" width="80" />
        
        <el-table-column prop="title" label="须知标题" min-width="200">
          <template #default="scope">
            <div class="guide-title">
              <span class="title-text">{{ scope.row.title }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="category" label="分类" width="120">
          <template #default="scope">
            <el-tag>{{ scope.row.category || '未分类' }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="content" label="内容预览" min-width="300">
          <template #default="scope">
            <div class="content-preview">
              {{ getContentPreview(scope.row.content) }}
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isActive ? 'success' : 'info'">
              {{ scope.row.isActive ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="sortOrder" label="排序" width="80" />
        
        <el-table-column prop="createdDate" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdDate) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewGuide(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="editGuide(scope.row)">编辑</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteGuide(scope.row)"
            >
              删除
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

    <!-- 创建/编辑须知对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEditing ? '编辑须知' : '添加须知'"
      width="800px"
    >
      <el-form
        ref="guideFormRef"
        :model="guideForm"
        :rules="guideRules"
        label-width="100px"
      >
        <el-form-item label="须知标题" prop="title">
          <el-input v-model="guideForm.title" placeholder="请输入须知标题" />
        </el-form-item>
        
        <el-form-item label="分类" prop="category">
          <el-select v-model="guideForm.category" placeholder="请选择分类" clearable style="width: 100%">
            <el-option
              v-for="category in categories"
              :key="category"
              :label="category"
              :value="category"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="须知内容" prop="content">
          <div class="rich-editor">
            <div class="editor-toolbar">
              <el-button size="small" @click="insertBold">粗体</el-button>
              <el-button size="small" @click="insertItalic">斜体</el-button>
              <el-button size="small" @click="insertUnderline">下划线</el-button>
              <el-button size="small" @click="insertLink">链接</el-button>
              <el-button size="small" @click="insertImage">图片</el-button>
            </div>
            <div 
              ref="editorRef"
              class="editor-content"
              contenteditable="true"
              @input="updateContent"
              v-html="guideForm.content"
            ></div>
          </div>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number
                v-model="guideForm.sortOrder"
                :min="0"
                placeholder="请输入排序"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="isActive">
              <el-radio-group v-model="guideForm.isActive">
                <el-radio :label="true">发布</el-radio>
                <el-radio :label="false">草稿</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="saveGuide" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 须知详情对话框 -->
    <el-dialog v-model="showGuideDetail" title="须知详情" width="800px">
      <div v-if="selectedGuide" class="guide-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="须知ID">{{ selectedGuide.recordID }}</el-descriptions-item>
            <el-descriptions-item label="须知标题">{{ selectedGuide.title }}</el-descriptions-item>
            <el-descriptions-item label="分类">{{ selectedGuide.category || '未分类' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="selectedGuide.isActive ? 'success' : 'info'">
                {{ selectedGuide.isActive ? '已发布' : '草稿' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="排序">{{ selectedGuide.sortOrder }}</el-descriptions-item>
            <el-descriptions-item label="创建时间">{{ formatDate(selectedGuide.createdDate) }}</el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <h4>须知内容</h4>
          <div class="content-display" v-html="selectedGuide.content"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 用户须知管理页面
 * 支持须知列表查看、搜索、筛选、添加、编辑、删除等功能
 * 集成后端API，实现完整的须知管理功能
 */

import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import { get, post, del } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showCreateDialog = ref(false)
const showGuideDetail = ref(false)
const isEditing = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const categoryFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 须知数据
const guides = ref<any[]>([])
const selectedGuides = ref<any[]>([])
const selectedGuide = ref<any>(null)
const categories = ref<string[]>([])

// 表单数据
const guideForm = reactive({
  recordID: '',
  title: '',
  category: '',
  content: '',
  sortOrder: 0,
  isActive: true
})

// 富文本编辑器引用
const editorRef = ref<HTMLElement>()

// 富文本编辑器方法
const insertBold = () => {
  document.execCommand('bold', false)
}

const insertItalic = () => {
  document.execCommand('italic', false)
}

const insertUnderline = () => {
  document.execCommand('underline', false)
}

const insertLink = () => {
  const url = prompt('请输入链接地址:')
  if (url) {
    document.execCommand('createLink', false, url)
  }
}

const insertImage = () => {
  const url = prompt('请输入图片地址:')
  if (url) {
    document.execCommand('insertImage', false, url)
  }
}

const updateContent = () => {
  if (editorRef.value) {
    guideForm.content = editorRef.value.innerHTML
  }
}

// 表单验证规则
const guideRules = {
  title: [
    { required: true, message: '请输入须知标题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入须知内容', trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序', trigger: 'blur' }
  ]
}

// 方法
/**
 * 加载须知列表
 */
const loadGuides = async () => {
  try {
    loading.value = true
    
    const params: any = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value
    }
    
    if (searchKeyword.value) {
      params.keyword = searchKeyword.value
    }
    
    if (categoryFilter.value) {
      params.category = categoryFilter.value
    }
    
    const response = await get(API_ROUTES.USER_GUIDE_LIST, params)
    if (response.code === 200) {
      guides.value = response.data.items || []
      totalCount.value = response.data.total || 0
    } else {
      throw new Error(response.message || '获取须知列表失败')
    }
  } catch (error) {
    console.error('获取须知列表失败:', error)
    ElMessage.error('获取须知列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载分类列表
 */
const loadCategories = async () => {
  try {
    const response = await get(API_ROUTES.USER_GUIDE_CATEGORIES)
    if (response.code === 200) {
      categories.value = response.data || []
    }
  } catch (error) {
    console.error('获取分类失败:', error)
  }
}

/**
 * 搜索须知
 */
const handleSearch = () => {
  currentPage.value = 1
  loadGuides()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchKeyword.value = ''
  categoryFilter.value = ''
  currentPage.value = 1
  loadGuides()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: any[]) => {
  selectedGuides.value = selection
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadGuides()
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadGuides()
}

/**
 * 获取内容预览
 */
const getContentPreview = (content: string) => {
  if (!content) return ''
  return content.length > 100 ? content.substring(0, 100) + '...' : content
}

/**
 * 查看须知详情
 */
const viewGuide = (guide: any) => {
  selectedGuide.value = guide
  showGuideDetail.value = true
}

/**
 * 编辑须知
 */
const editGuide = (guide: any) => {
  isEditing.value = true
  Object.assign(guideForm, guide)
  showCreateDialog.value = true
}

/**
 * 删除须知
 */
const deleteGuide = async (guide: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除须知 "${guide.title}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await del(`${API_ROUTES.USER_GUIDE_DELETE}/${guide.recordID}`)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadGuides()
    } else {
      throw new Error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除须知失败:', error)
      ElMessage.error('删除须知失败')
    }
  }
}

/**
 * 批量删除须知
 */
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedGuides.value.length} 个须知吗？`,
      '确认批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const guideIds = selectedGuides.value.map(guide => guide.recordID)
    const response = await post('/userguide/batch/delete', { guideIds })
    
    if (response.code === 200) {
      ElMessage.success('批量删除成功')
      loadGuides()
    } else {
      throw new Error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除须知失败:', error)
      ElMessage.error('批量删除须知失败')
    }
  }
}

/**
 * 保存须知
 */
const saveGuide = async () => {
  try {
    saving.value = true
    
    let response
    if (isEditing.value) {
      response = await post(API_ROUTES.USER_GUIDE_UPDATE, guideForm)
    } else {
      response = await post(API_ROUTES.USER_GUIDE_CREATE, guideForm)
    }
    
    if (response.code === 200) {
      ElMessage.success(isEditing.value ? '更新成功' : '添加成功')
      showCreateDialog.value = false
      loadGuides()
      resetForm()
    } else {
      throw new Error(response.message || (isEditing.value ? '更新失败' : '添加失败'))
    }
  } catch (error) {
    console.error('保存须知失败:', error)
    ElMessage.error('保存须知失败')
  } finally {
    saving.value = false
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(guideForm, {
    recordID: '',
    title: '',
    category: '',
    content: '',
    sortOrder: 0,
    isActive: true
  })
  isEditing.value = false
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
  loadGuides()
  loadCategories()
})
</script>

<style scoped>
.user-guide-management {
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

.guide-table-section {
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
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.total-count {
  font-size: 14px;
  color: #666;
}

.table-actions {
  display: flex;
  gap: 12px;
}

.guide-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.title-text {
  font-weight: 500;
  color: #333;
}

.content-preview {
  color: #666;
  line-height: 1.5;
}

.pagination-section {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.guide-detail {
  max-height: 600px;
  overflow-y: auto;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.content-display {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  line-height: 1.6;
}

/* 富文本编辑器样式 */
.rich-editor {
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.editor-toolbar {
  padding: 8px;
  background: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
  display: flex;
  gap: 8px;
}

.editor-content {
  min-height: 200px;
  padding: 12px;
  outline: none;
  line-height: 1.6;
}

.editor-content:focus {
  border-color: #409eff;
}

.editor-content p {
  margin: 0 0 8px 0;
}

.editor-content img {
  max-width: 100%;
  height: auto;
}

.editor-content a {
  color: #409eff;
  text-decoration: none;
}

.editor-content a:hover {
  text-decoration: underline;
}

/* 响应式设计 */
@media (max-width: 768px) {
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
}
</style> 