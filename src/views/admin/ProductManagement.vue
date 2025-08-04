<template>
  <div class="product-management">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">商品管理</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        添加商品
      </el-button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="search-section">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="商品名称">
          <el-input v-model="searchForm.productName" placeholder="请输入商品名称" clearable />
        </el-form-item>
        <el-form-item label="商品分类">
          <el-select v-model="searchForm.category" placeholder="请选择分类" clearable>
            <el-option
              v-for="item in categories"
              :key="item.numericalOrder"
              :label="item.goodCategory"
              :value="item.goodCategory"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable>
            <el-option label="在售" :value="true" />
            <el-option label="下架" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadProducts">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 商品列表 -->
    <div class="product-content">
      <el-table
        :data="products"
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column prop="productName" label="商品名称" min-width="200">
          <template #default="{ row }">
            <div class="product-info">
              <img v-if="row.carouselImages && row.carouselImages !== 'null'" :src="JSON.parse(row.carouselImages)[0]" class="product-image" />
              <div class="product-details">
                <div class="product-name">{{ row.productName || '未设置商品名称' }}</div>
                <div class="product-category">{{ row.goodCategory || '未设置分类' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="basePrice" label="基础价格" width="120">
          <template #default="{ row }">
            <span>¥{{ row.basePrice || 0 }}</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="isActive" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'danger'">
              {{ row.isActive ? '在售' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="createdDate" label="创建时间" width="180">
          <template #default="{ row }">
            <span>{{ formatDate(row.createdDate) }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="viewProduct(row)">查看</el-button>
            <el-button size="small" @click="editProduct(row)">编辑</el-button>
            <el-button size="small" @click="manageOptions(row)">选项</el-button>
            <el-button size="small" type="danger" @click="deleteProduct(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="totalItems"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 添加/编辑商品对话框 -->
    <el-dialog
      :title="isEdit ? '编辑商品' : '添加商品'"
      v-model="showAddDialog"
      width="800px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="productFormRef"
        :model="productForm"
        :rules="productRules"
        label-width="120px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="商品名称" prop="productName">
              <el-input v-model="productForm.productName" placeholder="请输入商品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品分类" prop="goodCategory">
              <el-select v-model="productForm.goodCategory" placeholder="请选择分类" style="width: 100%">
                <el-option
                  v-for="item in categories"
                  :key="item.numericalOrder"
                  :label="item.goodCategory"
                  :value="item.goodCategory"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="商品描述" prop="description">
          <el-input
            v-model="productForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入商品描述"
          />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="基础价格" prop="basePrice">
              <el-input-number
                v-model="productForm.basePrice"
                :precision="2"
                :min="0"
                :step="0.01"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="排序" prop="sortOrder">
              <el-input-number
                v-model="productForm.sortOrder"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="状态" prop="isActive">
          <el-switch
            v-model="productForm.isActive"
            :active-value="true"
            :inactive-value="false"
            active-text="在售"
            inactive-text="下架"
          />
        </el-form-item>
        
        <el-form-item label="轮播图">
          <el-upload
            ref="carouselUploadRef"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :file-list="carouselFileList"
            :on-success="handleCarouselSuccess"
            :on-remove="handleCarouselRemove"
            :before-upload="beforeImageUpload"
            list-type="picture-card"
            multiple
            accept="image/*"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="详情图">
          <el-upload
            ref="detailUploadRef"
            :action="uploadUrl"
            :headers="uploadHeaders"
            :file-list="detailFileList"
            :on-success="handleDetailSuccess"
            :on-remove="handleDetailRemove"
            :before-upload="beforeImageUpload"
            list-type="picture-card"
            multiple
            accept="image/*"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="saveProduct" :loading="saving">
            {{ isEdit ? '更新' : '添加' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 商品选项管理对话框 -->
    <el-dialog
      title="商品选项管理"
      v-model="showOptionsDialog"
      width="1000px"
      :close-on-click-modal="false"
    >
      <div class="options-management">
        <div class="options-header">
          <h3>商品：{{ currentProduct?.productName }}</h3>
          <el-button type="primary" @click="addOption">添加选项</el-button>
        </div>
        
        <div class="options-content">
          <el-table :data="productOptions" style="width: 100%">
            <el-table-column label="选项名称" width="150">
              <template #default="{ row }">
                <el-input v-model="row.optionName" placeholder="选项名称" />
              </template>
            </el-table-column>
            
            <el-table-column label="选项类型" width="120">
              <template #default="{ row }">
                <el-select v-model="row.optionType" placeholder="选项类型">
                  <el-option label="单选" :value="1" />
                  <el-option label="多选" :value="2" />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="关联选项" width="150">
              <template #default="{ row }">
                <el-select
                  v-model="row.parentOptionId"
                  placeholder="选择关联选项"
                  clearable
                  style="width: 100%"
                >
                  <el-option
                    v-for="option in getParentOptions(row)"
                    :key="option.optionId"
                    :label="option.optionName"
                    :value="option.optionId"
                  />
                </el-select>
              </template>
            </el-table-column>
            
            <el-table-column label="关联值" width="150">
              <template #default="{ row }">
                <el-input
                  v-model="row.parentValue"
                  placeholder="关联选项的值"
                  style="width: 100%"
                />
              </template>
            </el-table-column>
            
            <el-table-column label="选项值" min-width="300">
              <template #default="{ row }">
                <div class="option-values">
                  <div
                    v-for="(value, index) in getFilteredValues(row)"
                    :key="index"
                    class="option-value-item"
                  >
                    <el-input v-model="value.value" placeholder="值名称" style="width: 120px" />
                    <el-input-number
                      v-model="value.priceModifier"
                      :precision="2"
                      :step="0.01"
                      placeholder="价格影响"
                      style="width: 120px"
                    />
                    <el-button
                      type="danger"
                      size="small"
                      @click="removeOptionValue(row, index)"
                    >
                      删除
                    </el-button>
                  </div>
                  <el-button type="primary" size="small" @click="addOptionValue(row)">
                    添加值
                  </el-button>
                </div>
              </template>
            </el-table-column>
            
            <el-table-column label="操作" width="100">
              <template #default="{ $index }">
                <el-button
                  type="danger"
                  size="small"
                  @click="removeOption($index)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <div class="options-footer">
          <el-button @click="showOptionsDialog = false">取消</el-button>
          <el-button type="primary" @click="saveOptions" :loading="savingOptions">
            保存选项
          </el-button>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { get, post, put, del, upload } from '@/utils/request'
import { API_ROUTES, API_CONFIG } from '@/config/api'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 响应式数据
const loading = ref(false)
const saving = ref(false)
const savingOptions = ref(false)
const showAddDialog = ref(false)
const showOptionsDialog = ref(false)
const isEdit = ref(false)
const products = ref<any[]>([])
const categories = ref<any[]>([])
const productOptions = ref<any[]>([])
const currentProduct = ref<any>(null)

// 分页
const currentPage = ref(1)
const pageSize = ref(10)
const totalItems = ref(0)

// 搜索表单
const searchForm = reactive({
  productName: '',
  category: '',
  status: ''
})

// 商品表单
const productFormRef = ref()
const productForm = reactive({
  productId: '',
  productName: '',
  goodCategory: '',
  description: '',
  basePrice: 0,
  sortOrder: 0,
  isActive: true,
  carouselImages: '',
  detailImages: ''
})

// 文件上传
const carouselFileList = ref<any[]>([])
const detailFileList = ref<any[]>([])
const uploadUrl = computed(() => API_ROUTES.FILE_UPLOAD_IMAGE)
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.token}`
}))

// 表单验证规则
const productRules = {
  productName: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 100, message: '商品名称长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  goodCategory: [
    { required: true, message: '请选择商品分类', trigger: 'change' }
  ],
  basePrice: [
    { required: true, message: '请输入基础价格', trigger: 'blur' },
    { type: 'number', min: 0, message: '价格不能小于0', trigger: 'blur' }
  ]
}

// 方法
const loadProducts = async () => {
  try {
    loading.value = true
    const params = {
      pageSize: pageSize.value,
      pageIndex: currentPage.value,
      ...searchForm
    }
    
    const response = await get(API_ROUTES.PRODUCTS, params)
    
    if (response.code === 200 && response.data) {
      products.value = response.data.items || []
      totalItems.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取商品列表失败')
    }
  } catch (error) {
    console.error('获取商品列表失败:', error)
    ElMessage.error('获取商品列表失败')
  } finally {
    loading.value = false
  }
}

const loadCategories = async () => {
  try {
    const response = await get(API_ROUTES.CATEGORIES)
    if (response.code === 200 && response.data) {
      categories.value = response.data
    }
  } catch (error) {
    console.error('获取分类列表失败:', error)
  }
}

const resetSearch = () => {
  Object.assign(searchForm, {
    productName: '',
    category: '',
    status: ''
  })
  loadProducts()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  loadProducts()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  loadProducts()
}

const editProduct = (row: any) => {
  isEdit.value = true
  Object.assign(productForm, {
    productId: row.productId || '',
    productName: row.productName || '',
    goodCategory: row.goodCategory || '',
    description: row.description || '',
    basePrice: row.basePrice || 0,
    sortOrder: row.sortOrder || 0,
    isActive: row.isActive !== undefined ? row.isActive : true,
    carouselImages: row.carouselImages || '',
    detailImages: row.detailImages || ''
  })
  
  // 处理图片文件列表
  if (row.carouselImages) {
    try {
      const images = JSON.parse(row.carouselImages)
      carouselFileList.value = images.map((url: string, index: number) => ({
        name: `carousel_${index}.jpg`,
        url
      }))
    } catch (e) {
      carouselFileList.value = []
    }
  } else {
    carouselFileList.value = []
  }
  
  if (row.detailImages) {
    try {
      const images = JSON.parse(row.detailImages)
      detailFileList.value = images.map((url: string, index: number) => ({
        name: `detail_${index}.jpg`,
        url
      }))
    } catch (e) {
      detailFileList.value = []
    }
  } else {
    detailFileList.value = []
  }
  
  showAddDialog.value = true
}

const viewProduct = (row: any) => {
  // 查看商品详情
  console.log('查看商品:', row)
}

const deleteProduct = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除商品"${row.productName}"吗？删除后不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const response = await del(`${API_ROUTES.DELETE_PRODUCT}/${row.productId}`)
    
    if (response.code === 200) {
      ElMessage.success('删除成功')
      loadProducts()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除商品失败:', error)
      ElMessage.error('删除商品失败')
    }
  }
}

const manageOptions = async (row: any) => {
  currentProduct.value = row
  showOptionsDialog.value = true
  
  // 加载商品选项
  try {
    const response = await get(`${API_ROUTES.PRODUCT_OPTIONS}/${row.productId}`)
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

// 图片上传处理
const handleCarouselUpload = async (file: any) => {
  try {
    const formData = new FormData()
    formData.append('file', file.raw)
    
    const response = await upload(API_ROUTES.FILE_UPLOAD_IMAGE, formData)
    
    if (response.code === 200) {
      carouselFileList.value.push({
        name: file.name,
        url: response.data.url
      })
      ElMessage.success('轮播图上传成功')
    } else {
      ElMessage.error(response.message || '轮播图上传失败')
    }
  } catch (error) {
    console.error('轮播图上传失败:', error)
    ElMessage.error('轮播图上传失败')
  }
}

const handleDetailUpload = async (file: any) => {
  try {
    const formData = new FormData()
    formData.append('file', file.raw)
    
    const response = await upload(API_ROUTES.FILE_UPLOAD_IMAGE, formData)
    
    if (response.code === 200) {
      detailFileList.value.push({
        name: file.name,
        url: response.data.url
      })
      ElMessage.success('详情图上传成功')
    } else {
      ElMessage.error(response.message || '详情图上传失败')
    }
  } catch (error) {
    console.error('详情图上传失败:', error)
    ElMessage.error('详情图上传失败')
  }
}

const handleCarouselSuccess = (response: any, file: any) => {
  if (response.code === 200) {
    ElMessage.success('轮播图上传成功')
  } else {
    ElMessage.error('轮播图上传失败')
  }
}

const handleDetailSuccess = (response: any, file: any) => {
  if (response.code === 200) {
    ElMessage.success('详情图上传成功')
  } else {
    ElMessage.error('详情图上传失败')
  }
}

const handleCarouselRemove = (file: any) => {
  const index = carouselFileList.value.findIndex(f => f.name === file.name)
  if (index > -1) {
    carouselFileList.value.splice(index, 1)
  }
}

const handleDetailRemove = (file: any) => {
  const index = detailFileList.value.findIndex(f => f.name === file.name)
  if (index > -1) {
    detailFileList.value.splice(index, 1)
  }
}

// 图片上传前的验证
const beforeImageUpload = (file: any) => {
  const isImage = file.type.startsWith('image/')
  const isLt10M = file.size / 1024 / 1024 < 10

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }
  return true
}

const saveProduct = async () => {
  try {
    await productFormRef.value.validate()
    saving.value = true
    
    // 准备表单数据
    const formData = new FormData()
    formData.append('productId', productForm.productId || '')
    formData.append('productName', productForm.productName)
    formData.append('goodCategory', productForm.goodCategory)
    formData.append('description', productForm.description || '')
    formData.append('basePrice', productForm.basePrice.toString())
    
    // 添加轮播图
    carouselFileList.value.forEach((file: any) => {
      if (file.raw) {
        formData.append('carouselImages', file.raw)
      }
    })
    
    // 添加详情图
    detailFileList.value.forEach((file: any) => {
      if (file.raw) {
        formData.append('detailImages', file.raw)
      }
    })
    
    const url = isEdit.value ? API_ROUTES.UPDATE_PRODUCT : API_ROUTES.CREATE_PRODUCT
    const response = await upload(url, formData)
    
    if (response.code === 200) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      showAddDialog.value = false
      loadProducts()
      resetForm()
    } else {
      ElMessage.error(response.message || (isEdit.value ? '更新失败' : '添加失败'))
    }
  } catch (error) {
    console.error('保存商品失败:', error)
    ElMessage.error('保存商品失败')
  } finally {
    saving.value = false
  }
}

const resetForm = () => {
  isEdit.value = false
  Object.assign(productForm, {
    productId: '',
    productName: '',
    goodCategory: '',
    description: '',
    basePrice: 0,
    sortOrder: 0,
    isActive: true,
    carouselImages: '',
    detailImages: ''
  })
  carouselFileList.value = []
  detailFileList.value = []
  productFormRef.value?.resetFields()
}

// 选项管理
const addOption = () => {
  productOptions.value.push({
    recordID: 0,
    productId: currentProduct.value?.productId || '',
    optionId: Date.now().toString(),
    optionName: '',
    optionType: 1,
    parentOptionId: '',
    parentValue: '',
    createdDate: new Date(),
    values: []
  })
}

const removeOption = (index: number) => {
  productOptions.value.splice(index, 1)
}

const addOptionValue = (option: any) => {
  if (!option.values) {
    option.values = []
  }
  option.values.push({
    recordID: 0,
    valueId: Date.now().toString(),
    value: '',
    optionId: option.optionId,
    priceModifier: '0',
    createdDate: new Date()
  })
}

const removeOptionValue = (option: any, index: number) => {
  option.values.splice(index, 1)
}

// 获取可选的父选项（排除自己）
const getParentOptions = (currentOption: any) => {
  return productOptions.value.filter(option => 
    option.optionId !== currentOption.optionId
  )
}

// 根据父选项和父值过滤子选项的值
const getFilteredValues = (option: any) => {
  if (!option.parentOptionId || !option.parentValue) {
    return option.values || []
  }
  
  // 根据关联关系过滤值
  // 例如：如果父选项是"规格"，父值是"A"，那么子选项只能显示特定的值
  const parentOption = productOptions.value.find(opt => opt.optionId === option.parentOptionId)
  if (parentOption && parentOption.parentValue === option.parentValue) {
    // 这里可以根据具体的业务规则过滤值
    return option.values || []
  }
  
  return option.values || []
}

// 计算商品最终价格（包含选项价格影响）
const calculateFinalPrice = (basePrice: number, selectedOptions: any) => {
  let finalPrice = basePrice
  
  // 遍历所有选中的选项值，累加价格影响
  Object.values(selectedOptions).forEach((value: any) => {
    if (value && value.priceModifier) {
      finalPrice += parseFloat(value.priceModifier) || 0
    }
  })
  
  return finalPrice
}

// 验证选项关联关系
const validateOptionRelations = () => {
  for (const option of productOptions.value) {
    if (option.parentOptionId && option.parentValue) {
      const parentOption = productOptions.value.find(opt => opt.optionId === option.parentOptionId)
      if (!parentOption) {
        ElMessage.error(`选项"${option.optionName}"的关联选项不存在`)
        return false
      }
      
      const parentValue = parentOption.values?.find((val: any) => val.value === option.parentValue)
      if (!parentValue) {
        ElMessage.error(`选项"${option.optionName}"的关联值不存在`)
        return false
      }
    }
  }
  return true
}

const saveOptions = async () => {
  try {
    savingOptions.value = true
    
    // 验证选项关联关系
    if (!validateOptionRelations()) {
      return
    }
    
    // 准备数据
    const options = productOptions.value.map(option => ({
      recordID: option.recordID,
      productId: currentProduct.value.productId,
      optionId: option.optionId,
      optionName: option.optionName,
      optionType: option.optionType,
      parentOptionId: option.parentOptionId || '',
      parentValue: option.parentValue || '',
      createdDate: option.createdDate
    }))
    
    const values = productOptions.value.flatMap(option => 
      (option.values || []).map((value: any) => ({
        recordID: value.recordID,
        valueId: value.valueId,
        value: value.value,
        optionId: value.optionId,
        priceModifier: value.priceModifier,
        createdDate: value.createdDate
      }))
    )
    
    // 保存选项和价格关系
    const response = await post(API_ROUTES.PRODUCT_OPTIONS_SET, {
      productId: currentProduct.value.productId,
      options: options,
      values: values
    })
    
    if (response.code === 200) {
      ElMessage.success('选项保存成功')
      showOptionsDialog.value = false
    } else {
      ElMessage.error(response.message || '选项保存失败')
    }
  } catch (error) {
    console.error('保存选项失败:', error)
    ElMessage.error('保存选项失败')
  } finally {
    savingOptions.value = false
  }
}

const formatDate = (date: string | Date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

// 生命周期
onMounted(() => {
  loadProducts()
  loadCategories()
})
</script>

<style scoped>
.product-management {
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

.search-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.product-content {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.product-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 50px;
  height: 50px;
  object-fit: cover;
  border-radius: 4px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-weight: 500;
  margin-bottom: 4px;
}

.product-category {
  font-size: 12px;
  color: #909399;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.options-management {
  padding: 20px;
}

.options-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.options-header h3 {
  margin: 0;
}

.options-content {
  margin-bottom: 20px;
}

.option-values {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-value-item {
  display: flex;
  gap: 8px;
  align-items: center;
}

.options-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style> 