<template>
  <div class="announcement-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">公告管理</h1>
      <p class="page-subtitle">管理系统公告，包括发布、编辑、删除等操作</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索公告标题"
          clearable
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select v-model="statusFilter" placeholder="公告状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="已发布" value="active" />
          <el-option label="草稿" value="draft" />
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

    <!-- 公告列表 -->
    <div class="announcement-table-section">
      <div class="table-header">
        <div class="table-title">
          <h3>公告列表</h3>
          <span class="total-count">共 {{ totalCount }} 个公告</span>
        </div>
        <div class="table-actions">
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            发布公告
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedAnnouncements.length === 0">
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        :data="announcements"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="recordID" label="ID" width="80" />
        
        <el-table-column prop="title" label="公告标题" min-width="200">
          <template #default="scope">
            <div class="announcement-title">
              <span class="title-text">{{ scope.row.title }}</span>
              <el-tag 
                v-if="scope.row.isTop" 
                type="warning" 
                size="small"
              >
                置顶
              </el-tag>
            </div>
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
        
        <el-table-column prop="publishDate" label="发布时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.publishDate) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewAnnouncement(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="editAnnouncement(scope.row)">编辑</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteAnnouncement(scope.row)"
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

    <!-- 创建/编辑公告对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEditing ? '编辑公告' : '发布公告'"
      width="800px"
    >
      <el-form
        ref="announcementFormRef"
        :model="announcementForm"
        :rules="announcementRules"
        label-width="100px"
      >
        <el-form-item label="公告标题" prop="title">
          <el-input v-model="announcementForm.title" placeholder="请输入公告标题" />
        </el-form-item>
        
        <el-form-item label="公告内容" prop="content">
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
              v-html="announcementForm.content"
            ></div>
          </div>
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number
                v-model="announcementForm.sortOrder"
                :min="0"
                placeholder="请输入排序"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态" prop="isActive">
              <el-radio-group v-model="announcementForm.isActive">
                <el-radio :label="true">发布</el-radio>
                <el-radio :label="false">草稿</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="置顶" prop="isTop">
          <el-switch v-model="announcementForm.isTop" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAnnouncement" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 公告详情对话框 -->
    <el-dialog v-model="showAnnouncementDetail" title="公告详情" width="800px">
      <div v-if="selectedAnnouncement" class="announcement-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="公告ID">{{ selectedAnnouncement.id }}</el-descriptions-item>
            <el-descriptions-item label="公告标题">{{ selectedAnnouncement.title }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="selectedAnnouncement.isActive ? 'success' : 'info'">
                {{ selectedAnnouncement.isActive ? '已发布' : '草稿' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="排序">{{ selectedAnnouncement.sortOrder }}</el-descriptions-item>
            <el-descriptions-item label="置顶">
              <el-tag v-if="selectedAnnouncement.isTop" type="warning">是</el-tag>
              <span v-else>否</span>
            </el-descriptions-item>
            <el-descriptions-item label="发布时间">{{ formatDate(selectedAnnouncement.publishDate) }}</el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <h4>公告内容</h4>
          <div class="content-display" v-html="selectedAnnouncement.content"></div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 公告管理页面
 * 支持公告列表查看、搜索、筛选、添加、编辑、删除等功能
 * 集成后端API，实现完整的公告管理功能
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
const showAnnouncementDetail = ref(false)
const isEditing = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 公告数据
const announcements = ref<any[]>([])
const selectedAnnouncements = ref<any[]>([])
const selectedAnnouncement = ref<any>(null)

// 表单数据
const announcementForm = reactive({
  recordID: '',
  title: '',
  content: '',
  sortOrder: 0,
  isActive: true,
  isTop: false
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
    announcementForm.content = editorRef.value.innerHTML
  }
}

// 表单验证规则
const announcementRules = {
  title: [
    { required: true, message: '请输入公告标题', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入公告内容', trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序', trigger: 'blur' }
  ]
}

// 方法
/**
 * 加载公告列表
 */
const loadAnnouncements = async () => {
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
    
    const response = await get(API_ROUTES.ANNOUNCEMENTS, params)
    if (response.code === 200) {
      announcements.value = response.data.list || []
      totalCount.value = response.data.total || 0
    } else {
      throw new Error(response.message || '获取公告列表失败')
    }
  } catch (error) {
    console.error('获取公告列表失败:', error)
    ElMessage.error('获取公告列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索公告
 */
const handleSearch = () => {
  currentPage.value = 1
  loadAnnouncements()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadAnnouncements()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: any[]) => {
  selectedAnnouncements.value = selection
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadAnnouncements()
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadAnnouncements()
}

/**
 * 获取内容预览
 */
const getContentPreview = (content: string) => {
  if (!content) return ''
  return content.length > 100 ? content.substring(0, 100) + '...' : content
}

/**
 * 查看公告详情
 */
const viewAnnouncement = (announcement: any) => {
  selectedAnnouncement.value = announcement
  showAnnouncementDetail.value = true
}

/**
 * 编辑公告
 */
const editAnnouncement = (announcement: any) => {
  isEditing.value = true
  Object.assign(announcementForm, announcement)
  showCreateDialog.value = true
}

/**
 * 删除公告
 */
const deleteAnnouncement = async (announcement: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除公告 "${announcement.title}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await del(`${API_ROUTES.DELETE_ANNOUNCEMENT}/${announcement.recordID}`)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadAnnouncements()
    } else {
      throw new Error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除公告失败:', error)
      ElMessage.error('删除公告失败')
    }
  }
}

/**
 * 批量删除公告
 */
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedAnnouncements.value.length} 个公告吗？`,
      '确认批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const announcementIds = selectedAnnouncements.value.map(announcement => announcement.recordID)
    const response = await post(API_ROUTES.BATCH_DELETE_ANNOUNCEMENTS, { announcementIds })
    
    if (response.code === 200) {
      ElMessage.success('批量删除成功')
      loadAnnouncements()
    } else {
      throw new Error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除公告失败:', error)
      ElMessage.error('批量删除公告失败')
    }
  }
}

/**
 * 保存公告
 */
const saveAnnouncement = async () => {
  try {
    saving.value = true
    
    let response
    if (isEditing.value) {
      response = await post(API_ROUTES.UPDATE_ANNOUNCEMENT, announcementForm)
    } else {
      response = await post(API_ROUTES.CREATE_ANNOUNCEMENT, announcementForm)
    }
    
    if (response.code === 200) {
      ElMessage.success(isEditing.value ? '更新成功' : '发布成功')
      showCreateDialog.value = false
      loadAnnouncements()
      resetForm()
    } else {
      throw new Error(response.message || (isEditing.value ? '更新失败' : '发布失败'))
    }
  } catch (error) {
    console.error('保存公告失败:', error)
    ElMessage.error('保存公告失败')
  } finally {
    saving.value = false
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(announcementForm, {
    recordID: '',
    title: '',
    content: '',
    sortOrder: 0,
    isActive: true,
    isTop: false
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
  loadAnnouncements()
})
</script>

<style scoped>
.announcement-management {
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

.announcement-table-section {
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

.announcement-title {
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
  font-size: 14px;
  line-height: 1.4;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.announcement-detail {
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

.content-display {
  background: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  line-height: 1.6;
  color: #333;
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
  .announcement-management {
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
