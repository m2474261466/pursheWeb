<template>
  <div class="user-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
      <p class="page-subtitle">管理系统注册用户，查看用户信息和订单记录</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <div class="search-form">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索用户名、手机号或公司名称"
          clearable
          @keyup.enter="handleSearch"
          style="width: 300px"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        
        <el-select v-model="statusFilter" placeholder="用户状态" clearable style="width: 150px">
          <el-option label="全部" value="" />
          <el-option label="正常" value="active" />
          <el-option label="禁用" value="disabled" />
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

    <!-- 用户列表 -->
    <div class="user-table-section">
      <div class="table-header">
        <div class="table-title">
          <h3>用户列表</h3>
          <span class="total-count">共 {{ totalCount }} 个用户</span>
        </div>
        <div class="table-actions">
          <el-button type="primary" @click="showCreateDialog = true">
            <el-icon><Plus /></el-icon>
            添加用户
          </el-button>
          <el-button type="danger" @click="handleBatchDelete" :disabled="selectedUsers.length === 0">
            <el-icon><Delete /></el-icon>
            批量删除
          </el-button>
        </div>
      </div>

      <el-table
        :data="users"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="id" label="用户ID" width="120" />
        
        <el-table-column prop="companyName" label="公司名称" min-width="150">
          <template #default="scope">
            <div class="user-info">
              <el-avatar :size="32" :src="scope.row.avatar">
                {{ scope.row.companyName?.charAt(0) || 'U' }}
              </el-avatar>
              <span class="company-name">{{ scope.row.companyName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="phone" label="手机号" width="130" />
        
        <el-table-column prop="discount" label="折扣" width="100">
          <template #default="scope">
            <el-tag type="success">{{ scope.row.discount || '无折扣' }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="orderCount" label="订单数" width="100" />
        
        <el-table-column prop="totalSpent" label="消费总额" width="120">
          <template #default="scope">
            ¥{{ scope.row.totalSpent || 0 }}
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createTime" label="注册时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button size="small" @click="viewUser(scope.row)">查看</el-button>
            <el-button size="small" type="primary" @click="editUser(scope.row)">编辑</el-button>
            <el-button 
              size="small" 
              type="danger" 
              @click="deleteUser(scope.row)"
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

    <!-- 创建/编辑用户对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="isEditing ? '编辑用户' : '添加用户'"
      width="600px"
    >
      <el-form
        ref="userFormRef"
        :model="userForm"
        :rules="userRules"
        label-width="100px"
      >
        <el-form-item label="公司名称" prop="companyName">
          <el-input v-model="userForm.companyName" placeholder="请输入公司名称" />
        </el-form-item>
        
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        
        <el-form-item label="密码" prop="password" v-if="!isEditing">
          <el-input v-model="userForm.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        
        <el-form-item label="折扣" prop="discount">
          <el-input-number
            v-model="userForm.discount"
            :min="0"
            :max="1"
            :precision="2"
            :step="0.01"
            placeholder="请输入折扣率"
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userForm.status">
            <el-radio label="active">正常</el-radio>
            <el-radio label="disabled">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="saveUser" :loading="saving">保存</el-button>
      </template>
    </el-dialog>

    <!-- 用户详情对话框 -->
    <el-dialog v-model="showUserDetail" title="用户详情" width="800px">
      <div v-if="selectedUser" class="user-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="用户ID">{{ selectedUser.id }}</el-descriptions-item>
            <el-descriptions-item label="公司名称">{{ selectedUser.companyName }}</el-descriptions-item>
            <el-descriptions-item label="手机号">{{ selectedUser.phone }}</el-descriptions-item>
            <el-descriptions-item label="折扣">{{ selectedUser.discount || '无折扣' }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="selectedUser.status === 'active' ? 'success' : 'danger'">
                {{ selectedUser.status === 'active' ? '正常' : '禁用' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="注册时间">{{ formatDate(selectedUser.createTime) }}</el-descriptions-item>
          </el-descriptions>
        </div>
        
        <div class="detail-section">
          <h4>订单统计</h4>
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-value">{{ selectedUser.orderCount || 0 }}</div>
                <div class="stat-label">总订单数</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-value">¥{{ selectedUser.totalSpent || 0 }}</div>
                <div class="stat-label">消费总额</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-card">
                <div class="stat-value">{{ selectedUser.lastOrderTime ? formatDate(selectedUser.lastOrderTime) : '无' }}</div>
                <div class="stat-label">最后下单时间</div>
              </div>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 用户管理页面
 * 支持用户列表查看、搜索、筛选、添加、编辑、删除等功能
 * 集成后端API，实现完整的用户管理功能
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
const showUserDetail = ref(false)
const isEditing = ref(false)

// 搜索和筛选
const searchKeyword = ref('')
const statusFilter = ref('')

// 分页
const currentPage = ref(1)
const pageSize = ref(20)
const totalCount = ref(0)

// 用户数据
const users = ref<any[]>([])
const selectedUsers = ref<any[]>([])
const selectedUser = ref<any>(null)

// 表单数据
const userForm = reactive({
  id: '',
  companyName: '',
  phone: '',
  password: '',
  discount: 1.0,
  status: 'active'
})

// 表单验证规则
const userRules = {
  companyName: [
    { required: true, message: '请输入公司名称', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  discount: [
    { required: true, message: '请输入折扣率', trigger: 'blur' }
  ]
}

// 方法
/**
 * 加载用户列表
 */
const loadUsers = async () => {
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
    
    const response = await get(API_ROUTES.USERS, params)
    if (response.code === 200) {
      users.value = response.data.list || []
      totalCount.value = response.data.total || 0
    } else {
      throw new Error(response.message || '获取用户列表失败')
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
    ElMessage.error('获取用户列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索用户
 */
const handleSearch = () => {
  currentPage.value = 1
  loadUsers()
}

/**
 * 重置搜索
 */
const resetSearch = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  loadUsers()
}

/**
 * 处理选择变化
 */
const handleSelectionChange = (selection: any[]) => {
  selectedUsers.value = selection
}

/**
 * 处理分页大小变化
 */
const handleSizeChange = (size: number) => {
  pageSize.value = size
  currentPage.value = 1
  loadUsers()
}

/**
 * 处理当前页变化
 */
const handleCurrentChange = (page: number) => {
  currentPage.value = page
  loadUsers()
}

/**
 * 查看用户详情
 */
const viewUser = (user: any) => {
  selectedUser.value = user
  showUserDetail.value = true
}

/**
 * 编辑用户
 */
const editUser = (user: any) => {
  isEditing.value = true
  Object.assign(userForm, user)
  showCreateDialog.value = true
}

/**
 * 删除用户
 */
const deleteUser = async (user: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户 "${user.companyName}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await del(`${API_ROUTES.DELETE_USER}/${user.id}`)
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadUsers()
    } else {
      throw new Error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除用户失败:', error)
      ElMessage.error('删除用户失败')
    }
  }
}

/**
 * 批量删除用户
 */
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedUsers.value.length} 个用户吗？`,
      '确认批量删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const userIds = selectedUsers.value.map(user => user.id)
    const response = await post(API_ROUTES.USERS_BATCH_DELETE, { userIds })
    
    if (response.code === 200) {
      ElMessage.success('批量删除成功')
      loadUsers()
    } else {
      throw new Error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量删除用户失败:', error)
      ElMessage.error('批量删除用户失败')
    }
  }
}

/**
 * 保存用户
 */
const saveUser = async () => {
  try {
    saving.value = true
    
    const url = isEditing.value ? `${API_ROUTES.UPDATE_USER}/${userForm.id}` : API_ROUTES.CREATE_USER
    const method = isEditing.value ? 'put' : 'post'
    
    const response = await (method === 'put' ? post : post)(url, userForm)
    
    if (response.code === 200) {
      ElMessage.success(isEditing.value ? '更新成功' : '创建成功')
      showCreateDialog.value = false
      loadUsers()
      resetForm()
    } else {
      throw new Error(response.message || (isEditing.value ? '更新失败' : '创建失败'))
    }
  } catch (error) {
    console.error('保存用户失败:', error)
    ElMessage.error('保存用户失败')
  } finally {
    saving.value = false
  }
}

/**
 * 重置表单
 */
const resetForm = () => {
  Object.assign(userForm, {
    id: '',
    companyName: '',
    phone: '',
    password: '',
    discount: 1.0,
    status: 'active'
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
  loadUsers()
})
</script>

<style scoped>
.user-management {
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

.user-table-section {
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

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.company-name {
  font-weight: 500;
  color: #333;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.user-detail {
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

.stat-card {
  text-align: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-management {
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