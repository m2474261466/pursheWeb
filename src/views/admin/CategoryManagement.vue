<template>
  <div class="category-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">商品分类管理</h1>
      <el-button type="primary" @click="addCategory">
        <el-icon><Plus /></el-icon>
        添加分类
      </el-button>
    </div>

    <!-- 分类列表 -->
    <div class="category-content">
      <el-table
        :data="categories"
        v-loading="loading"
        style="width: 100%"
        row-key="numericalOrder"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      >
        <el-table-column prop="goodCategory" label="分类名称" min-width="200">
          <template #default="{ row }">
            <span>{{ row.goodCategory }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="goodCategoryParent" label="父分类" min-width="150">
          <template #default="{ row }">
            <span>{{ row.goodCategoryParent || '-' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="isHiden" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isHiden ? 'danger' : 'success'">
              {{ row.isHiden ? '隐藏' : '显示' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createdDate" label="创建时间" width="180">
          <template #default="{ row }">
            <span>{{ formatDate(row.createdDate) }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="editCategory(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="deleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 添加/编辑分类对话框 -->
    <el-dialog
      :title="isEdit ? '编辑分类' : '添加分类'"
      v-model="showAddDialog"
      width="500px"
    >
      <el-form
        ref="categoryFormRef"
        :model="categoryForm"
        :rules="categoryRules"
        label-width="100px"
      >
        <el-form-item label="分类名称" prop="goodCategory">
          <el-input v-model="categoryForm.goodCategory" placeholder="请输入分类名称" />
        </el-form-item>
        
        <el-form-item label="父分类" prop="goodCategoryParent">
          <el-select
            v-model="categoryForm.goodCategoryParent"
            placeholder="请选择父分类（可选）"
            clearable
            style="width: 100%"
          >
            <el-option
              v-for="item in parentCategories"
              :key="item.numericalOrder"
              :label="item.goodCategory"
              :value="item.goodCategory"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态" prop="isHiden">
          <el-switch
            v-model="categoryForm.isHiden"
            :active-value="true"
            :inactive-value="false"
            active-text="隐藏"
            inactive-text="显示"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="saveCategory" :loading="saving">
            {{ isEdit ? '更新' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { get, post, put, del } from '@/utils/request'
import { API_ROUTES } from '@/config/api'

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const showAddDialog = ref(false)
const isEdit = ref(false)
const categories = ref<any[]>([])
const parentCategories = ref<any[]>([])

// 表单数据
const categoryFormRef = ref()
const categoryForm = reactive({
  numericalOrder: '',
  goodCategory: '',
  goodCategoryParent: '',
  isHiden: false
})

// 表单验证规则
const categoryRules = {
  goodCategory: [
    { required: true, message: '请输入分类名称', trigger: 'blur' },
    { min: 2, max: 50, message: '分类名称长度在 2 到 50 个字符', trigger: 'blur' }
  ]
}

// 方法
const loadCategories = async () => {
  try {
    loading.value = true
    const response = await get(API_ROUTES.CATEGORIES)
    
    if (response.code === 200 && response.data) {
      categories.value = response.data
      // 构建父分类选项（排除当前编辑的分类）
      parentCategories.value = response.data.filter((cat: any) => 
        !isEdit.value || cat.numericalOrder !== categoryForm.numericalOrder
      )
    } else {
      ElMessage.error(response.message || '获取分类列表失败')
    }
  } catch (error) {
    console.error('获取分类列表失败:', error)
    ElMessage.error('获取分类列表失败')
  } finally {
    loading.value = false
  }
}

const editCategory = (row: any) => {
  isEdit.value = true
  Object.assign(categoryForm, row)
  showAddDialog.value = true
}

const addCategory = () => {
  isEdit.value = false
  resetForm()
  showAddDialog.value = true
}

const deleteCategory = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分类"${row.goodCategory}"吗？删除后不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await post(API_ROUTES.CATEGORY_DELETE, {
      numericalOrder: [row.numericalOrder]
    })
    
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadCategories()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除分类失败:', error)
      ElMessage.error('删除分类失败')
    }
  }
}

const saveCategory = async () => {
  try {
    await categoryFormRef.value.validate()
    saving.value = true
    
    const url = isEdit.value ? API_ROUTES.CATEGORY_UPDATE : API_ROUTES.CATEGORY_CREATE
    const method = isEdit.value ? put : post
    
    const response = await method(url, categoryForm)
    
    if (response.code === 200) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      showAddDialog.value = false
      loadCategories()
      resetForm()
    } else {
      ElMessage.error(response.message || (isEdit.value ? '更新失败' : '添加失败'))
    }
  } catch (error) {
    console.error('保存分类失败:', error)
    ElMessage.error('保存分类失败')
  } finally {
    saving.value = false
  }
}

const resetForm = () => {
  isEdit.value = false
  Object.assign(categoryForm, {
    numericalOrder: '',
    goodCategory: '',
    goodCategoryParent: '',
    isHiden: false
  })
  categoryFormRef.value?.resetFields()
}

const formatDate = (date: string | Date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.category-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.category-content {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style> 