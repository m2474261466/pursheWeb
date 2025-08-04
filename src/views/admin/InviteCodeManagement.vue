<template>
  <div class="invite-code-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">邀请码管理</h1>
      <p class="page-subtitle">管理系统邀请码，包括生成、编辑、删除等操作</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索邀请码"
          clearable
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select v-model="statusFilter" placeholder="使用状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="未使用" value="false" />
          <el-option label="已使用" value="true" />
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

    <!-- 邀请码列表 -->
    <div class="invite-code-table-section">
      <div class="table-header">
        <div class="table-title">
          <h3>邀请码列表</h3>
          <span class="total-count">共 {{ totalCount }} 个邀请码</span>
        </div>
        <div class="table-actions">
          <el-button type="primary" @click="showGenerateDialog = true">
            <el-icon><Plus /></el-icon>
            生成邀请码
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedInviteCodes.length === 0">
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        :data="inviteCodes"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="recordID" label="ID" width="80" />
        
        <el-table-column prop="inviteCode" label="邀请码" width="150">
          <template #default="scope">
            <div class="invite-code-display">
              <span class="code-text">{{ scope.row.inviteCode }}</span>
              <el-button 
                size="small" 
                type="text" 
                @click="copyInviteCode(scope.row.inviteCode)"
              >
                复制
              </el-button>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="discount" label="折扣" width="100">
          <template #default="scope">
            <el-tag :type="getDiscountType(scope.row.discount)">
              {{ scope.row.discount }}折
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="isUse" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.isUse ? 'success' : 'info'">
              {{ scope.row.isUse ? '已使用' : '未使用' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="usedBy" label="使用者" width="150">
          <template #default="scope">
            <span v-if="scope.row.usedBy">{{ scope.row.usedBy }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="usedTime" label="使用时间" width="180">
          <template #default="scope">
            <span v-if="scope.row.usedTime">{{ formatDate(scope.row.usedTime) }}</span>
            <span v-else class="text-muted">-</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="createdDate" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdDate) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="editInviteCode(scope.row)">编辑</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteInviteCode(scope.row)"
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

    <!-- 生成邀请码对话框 -->
    <el-dialog v-model="showGenerateDialog" title="生成邀请码" width="500px">
      <el-form
        ref="generateFormRef"
        :model="generateForm"
        :rules="generateRules"
        label-width="100px"
      >
        <el-form-item label="邀请码" prop="inviteCode">
          <el-input v-model="generateForm.inviteCode" placeholder="请输入邀请码">
            <template #append>
              <el-button @click="generateRandomCode">随机生成</el-button>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="折扣" prop="discount">
          <el-input-number
            v-model="generateForm.discount"
            :min="0.1"
            :max="1"
            :step="0.05"
            :precision="2"
            placeholder="请输入折扣"
            style="width: 100%"
          />
          <div class="form-tip">折扣范围：0.1-1.0，1.0表示无折扣</div>
        </el-form-item>
        
        <el-form-item label="生成数量" prop="count">
          <el-input-number
            v-model="generateForm.count"
            :min="1"
            :max="100"
            placeholder="请输入生成数量"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showGenerateDialog = false">取消</el-button>
        <el-button type="primary" @click="generateInviteCodes" :loading="generating">生成</el-button>
      </template>
    </el-dialog>

    <!-- 编辑邀请码对话框 -->
    <el-dialog v-model="showEditDialog" title="编辑邀请码" width="500px">
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="100px"
      >
        <el-form-item label="邀请码" prop="inviteCode">
          <el-input v-model="editForm.inviteCode" placeholder="请输入邀请码" />
        </el-form-item>
        
        <el-form-item label="折扣" prop="discount">
          <el-input-number
            v-model="editForm.discount"
            :min="0.1"
            :max="1"
            :step="0.05"
            :precision="2"
            placeholder="请输入折扣"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="isUse">
          <el-switch v-model="editForm.isUse" />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showEditDialog = false">取消</el-button>
        <el-button type="primary" @click="saveEditInviteCode" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 邀请码管理页面
 * 支持邀请码列表查看、搜索、筛选、生成、编辑、删除等功能
 * 集成后端API，实现完整的邀请码管理功能
 */

import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Delete } from '@element-plus/icons-vue'
import { get, post, del } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

// 响应式数据
const loading = ref(false)
const generating = ref(false)
const saving = ref(false)
const showGenerateDialog = ref(false)
const showEditDialog = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 邀请码数据
const inviteCodes = ref<any[]>([])
const selectedInviteCodes = ref<any[]>([])

// 生成表单
const generateForm = reactive({
  inviteCode: '',
  discount: 0.95,
  count: 1
})

// 编辑表单
const editForm = reactive({
  recordID: '',
  numericalOrder: '',
  inviteCode: '',
  discount: 0.95,
  isUse: false
})

// 表单验证规则
const generateRules = {
  inviteCode: [
    { required: true, message: '请输入邀请码', trigger: 'blur' }
  ],
  discount: [
    { required: true, message: '请输入折扣', trigger: 'blur' }
  ],
  count: [
    { required: true, message: '请输入生成数量', trigger: 'blur' }
  ]
}

const editRules = {
  inviteCode: [
    { required: true, message: '请输入邀请码', trigger: 'blur' }
  ],
  discount: [
    { required: true, message: '请输入折扣', trigger: 'blur' }
  ]
}

// 方法
/**
 * 加载邀请码列表
 */
const loadInviteCodes = async () => {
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
      params.isUse = statusFilter.value
    }
    
    const response = await get(API_ROUTES.INVITE_CODES, params)
    if (response.code === 200) {
      inviteCodes.value = response.data.list || []
      totalCount.value = response.data.total || 0
    } else {
      throw new Error(response.message || '获取邀请码列表失败')
    }
  } catch (error) {
    console.error('获取邀请码列表失败:', error)
    ElMessage.error('获取邀请码列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索邀请码
 */
const handleSearch = () => {
  currentPage.value = 1
  loadInviteCodes()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadInviteCodes()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: any[]) => {
  selectedInviteCodes.value = selection
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadInviteCodes()
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadInviteCodes()
}

/**
 * 获取折扣类型
 */
const getDiscountType = (discount: number) => {
  if (discount >= 0.9) return 'success'
  if (discount >= 0.8) return 'warning'
  return 'danger'
}

/**
 * 复制邀请码
 */
const copyInviteCode = (code: string) => {
  navigator.clipboard.writeText(code).then(() => {
    ElMessage.success('邀请码已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}

/**
 * 生成随机邀请码
 */
const generateRandomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = 'INV'
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  generateForm.inviteCode = result
}

/**
 * 生成邀请码
 */
const generateInviteCodes = async () => {
  try {
    generating.value = true
    
    const response = await post(API_ROUTES.INVITE_CODE_CREATE, generateForm)
    
    if (response.code === 200) {
      ElMessage.success('邀请码生成成功')
      showGenerateDialog.value = false
      loadInviteCodes()
      resetGenerateForm()
    } else {
      throw new Error(response.message || '生成邀请码失败')
    }
  } catch (error) {
    console.error('生成邀请码失败:', error)
    ElMessage.error('生成邀请码失败')
  } finally {
    generating.value = false
  }
}

/**
 * 重置生成表单
 */
const resetGenerateForm = () => {
  Object.assign(generateForm, {
    inviteCode: '',
    discount: 0.95,
    count: 1
  })
}

/**
 * 编辑邀请码
 */
const editInviteCode = (inviteCode: any) => {
  Object.assign(editForm, inviteCode)
  showEditDialog.value = true
}

/**
 * 保存编辑的邀请码
 */
const saveEditInviteCode = async () => {
  try {
    saving.value = true
    
    const response = await post(`${API_ROUTES.INVITE_CODE_UPDATE}/${editForm.numericalOrder}`, editForm)
    
    if (response.code === 200) {
      ElMessage.success('邀请码更新成功')
      showEditDialog.value = false
      loadInviteCodes()
    } else {
      throw new Error(response.message || '更新邀请码失败')
    }
  } catch (error) {
    console.error('更新邀请码失败:', error)
    ElMessage.error('更新邀请码失败')
  } finally {
    saving.value = false
  }
}

/**
 * 删除邀请码
 */
const deleteInviteCode = async (inviteCode: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除邀请码 "${inviteCode.inviteCode}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await del(`${API_ROUTES.INVITE_CODE_DELETE}/${inviteCode.numericalOrder}`)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadInviteCodes()
    } else {
      throw new Error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除邀请码失败:', error)
      ElMessage.error('删除邀请码失败')
    }
  }
}

/**
 * 批量删除邀请码
 */
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedInviteCodes.value.length} 个邀请码吗？`,
      '确认批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const inviteCodeIds = selectedInviteCodes.value.map(inviteCode => inviteCode.numericalOrder)
    const response = await post(API_ROUTES.INVITE_CODE_BATCH_DELETE, { inviteCodeIds })
    
    if (response.code === 200) {
      ElMessage.success('批量删除成功')
      loadInviteCodes()
    } else {
      throw new Error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除邀请码失败:', error)
      ElMessage.error('批量删除邀请码失败')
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
  loadInviteCodes()
})
</script>

<style scoped>
.invite-code-management {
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

.invite-code-table-section {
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

.invite-code-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.code-text {
  font-family: 'Courier New', monospace;
  font-weight: 500;
  color: #333;
}

.text-muted {
  color: #999;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.form-tip {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .invite-code-management {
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