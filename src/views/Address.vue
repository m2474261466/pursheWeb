<template>
  <div class="address-page">
    <div class="page-header">
      <h1>地址管理</h1>
      <p>管理您的收货地址</p>
    </div>

    <!-- 地址列表 -->
    <div class="address-list">
      <el-card 
        v-for="address in addresses" 
        :key="address.recordID" 
        class="address-card"
        :class="{ 'default-address': address.isDefault }"
      >
        <div class="address-content">
          <div class="address-info">
            <div class="address-header">
              <div class="receiver-info">
                <span class="receiver-name">{{ address.receiverName }}</span>
                <span class="receiver-phone">{{ address.receiverPhone }}</span>
                <el-tag v-if="address.isDefault" type="success" size="small">默认地址</el-tag>
              </div>
              <div class="address-actions">
                <el-button 
                  v-if="!address.isDefault" 
                  type="text" 
                  size="small"
                  @click="setDefaultAddress(address.recordID)"
                >
                  设为默认
                </el-button>
                <el-button 
                  type="text" 
                  size="small"
                  @click="editAddress(address)"
                >
                  编辑
                </el-button>
                <el-button 
                  type="text" 
                  size="small"
                  class="delete-btn"
                  @click="deleteAddress(address.recordID)"
                >
                  删除
                </el-button>
              </div>
            </div>
            
            <div class="address-detail">
              <p class="address-text">
                {{ address.province }} {{ address.city }} {{ address.district }} {{ address.detailAddress }}
              </p>
              <p v-if="address.postalCode" class="postal-code">邮编：{{ address.postalCode }}</p>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 新增地址卡片 -->
      <el-card class="address-card add-address-card" @click="showAddressDialog = true">
        <div class="add-address-content">
          <el-icon class="add-icon"><Plus /></el-icon>
          <p>新增收货地址</p>
        </div>
      </el-card>
    </div>

    <!-- 地址编辑弹窗 -->
    <el-dialog
      v-model="showAddressDialog"
      :title="isEditing ? '编辑地址' : '新增地址'"
      width="500px"
      class="address-dialog"
    >
      <el-form 
        :model="addressForm" 
        :rules="addressRules" 
        ref="addressFormRef"
        label-width="80px"
      >
        <el-form-item label="收货人" prop="receiverName">
          <el-input 
            v-model="addressForm.receiverName" 
            placeholder="请输入收货人姓名"
          />
        </el-form-item>
        
        <el-form-item label="手机号" prop="receiverPhone">
          <el-input 
            v-model="addressForm.receiverPhone" 
            placeholder="请输入手机号"
            maxlength="11"
          />
        </el-form-item>
        
        <el-form-item label="所在地区" prop="region">
          <el-cascader
            v-model="addressForm.region"
            :options="regionOptions"
            placeholder="请选择所在地区"
            :props="{
              value: 'code',
              label: 'name',
              children: 'children'
            }"
          />
        </el-form-item>
        
        <el-form-item label="详细地址" prop="detailAddress">
          <el-input 
            v-model="addressForm.detailAddress" 
            type="textarea"
            :rows="3"
            placeholder="请输入详细地址"
          />
        </el-form-item>
        
        <el-form-item label="邮编" prop="postalCode">
          <el-input 
            v-model="addressForm.postalCode" 
            placeholder="请输入邮编（可选）"
            maxlength="6"
          />
        </el-form-item>
        
        <el-form-item>
          <el-checkbox v-model="addressForm.isDefault">
            设为默认收货地址
          </el-checkbox>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="showAddressDialog = false">取消</el-button>
        <el-button type="primary" @click="saveAddress">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * 地址管理页面
 * 包含地址列表展示、新增、编辑、删除、设为默认等功能
 */

import { ref, reactive, onMounted } from 'vue'
import { get, post, del, put } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

// 响应式数据
const addresses = ref<any[]>([])
const showAddressDialog = ref(false)
const isEditing = ref(false)
const addressFormRef = ref()

// 地址表单
const addressForm = reactive({
  recordID: '',
  receiverName: '',
  receiverPhone: '',
  region: [] as string[],
  detailAddress: '',
  postalCode: '',
  isDefault: false
})

// 表单验证规则
const addressRules = {
  receiverName: [
    { required: true, message: '请输入收货人姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在2-20个字符', trigger: 'blur' }
  ],
  receiverPhone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  region: [
    { required: true, message: '请选择所在地区', trigger: 'change' }
  ],
  detailAddress: [
    { required: true, message: '请输入详细地址', trigger: 'blur' },
    { min: 5, max: 100, message: '地址长度在5-100个字符', trigger: 'blur' }
  ],
  postalCode: [
    { pattern: /^\d{6}$/, message: '邮编为6位数字', trigger: 'blur' }
  ]
}

// 地区选项（简化版，实际项目中应该从后端获取）
const regionOptions = [
  {
    code: '110000',
    name: '北京市',
    children: [
      {
        code: '110100',
        name: '北京市',
        children: [
          { code: '110101', name: '东城区' },
          { code: '110102', name: '西城区' },
          { code: '110105', name: '朝阳区' },
          { code: '110106', name: '丰台区' }
        ]
      }
    ]
  },
  {
    code: '310000',
    name: '上海市',
    children: [
      {
        code: '310100',
        name: '上海市',
        children: [
          { code: '310101', name: '黄浦区' },
          { code: '310104', name: '徐汇区' },
          { code: '310105', name: '长宁区' },
          { code: '310106', name: '静安区' }
        ]
      }
    ]
  },
  {
    code: '440000',
    name: '广东省',
    children: [
      {
        code: '440100',
        name: '广州市',
        children: [
          { code: '440103', name: '荔湾区' },
          { code: '440104', name: '越秀区' },
          { code: '440105', name: '海珠区' },
          { code: '440106', name: '天河区' }
        ]
      },
      {
        code: '440300',
        name: '深圳市',
        children: [
          { code: '440303', name: '罗湖区' },
          { code: '440304', name: '福田区' },
          { code: '440305', name: '南山区' },
          { code: '440306', name: '宝安区' }
        ]
      }
    ]
  }
]

// 方法
const loadAddresses = async () => {
  try {
    const response = await get(API_ROUTES.ADDRESSES)
    
    if (response.code === 200) {
      addresses.value = response.data || []
      console.log('加载的地址数据:', addresses.value)
    } else {
      throw new Error(response.message || '获取地址列表失败')
    }
  } catch (error) {
    console.error('加载地址失败:', error)
    ElMessage.error('加载地址失败')
  }
}

const resetAddressForm = () => {
  Object.assign(addressForm, {
    recordID: '',
    receiverName: '',
    receiverPhone: '',
    region: [],
    detailAddress: '',
    postalCode: '',
    isDefault: false
  })
}

const editAddress = (address: any) => {
  isEditing.value = true
  Object.assign(addressForm, {
    recordID: address.recordID,
    receiverName: address.receiverName,
    receiverPhone: address.receiverPhone,
    region: [address.provinceCode, address.cityCode, address.districtCode],
    detailAddress: address.detailAddress,
    postalCode: address.postalCode || '',
    isDefault: address.isDefault
  })
  showAddressDialog.value = true
}

const saveAddress = async () => {
  try {
    await addressFormRef.value.validate()
    
    const addressData = {
      ...addressForm,
      provinceCode: addressForm.region[0],
      cityCode: addressForm.region[1],
      districtCode: addressForm.region[2],
      province: getRegionName(addressForm.region[0]),
      city: getRegionName(addressForm.region[1]),
      district: getRegionName(addressForm.region[2])
    }
    
    // 删除region字段，避免发送到后端
    const { region, ...dataToSend } = addressData
    
    const url = isEditing.value ? API_ROUTES.UPDATE_ADDRESS : API_ROUTES.CREATE_ADDRESS
    const response = await post(url, dataToSend)
    
    if (response.code === 200) {
      ElMessage.success(isEditing.value ? '地址更新成功' : '地址添加成功')
      showAddressDialog.value = false
      loadAddresses()
    }
  } catch (error) {
    console.error('保存地址失败:', error)
    ElMessage.error('保存地址失败')
  }
}

const deleteAddress = async (addressId: number) => {
  try {
    if (!addressId) {
      ElMessage.error('地址ID不能为空')
      return
    }
    
    await ElMessageBox.confirm('确定要删除这个地址吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await del(`${API_ROUTES.ADDRESS_DELETE}/${addressId}`)
    
    if (response.code === 200) {
      ElMessage.success('地址删除成功')
      loadAddresses()
    } else {
      throw new Error(response.message || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除地址失败:', error)
      ElMessage.error('删除地址失败')
    }
  }
}

const setDefaultAddress = async (addressId: number) => {
  try {
    if (!addressId) {
      ElMessage.error('地址ID不能为空')
      return
    }
    
    const response = await put(`${API_ROUTES.ADDRESS_SET_DEFAULT}/${addressId}`)
    
    if (response.code === 200) {
      ElMessage.success('设置默认地址成功')
      loadAddresses()
    } else {
      throw new Error(response.message || '设置失败')
    }
  } catch (error) {
    console.error('设置默认地址失败:', error)
    ElMessage.error('设置默认地址失败')
  }
}

const getRegionName = (code: string) => {
  // 根据地区代码获取地区名称
  // 这里简化处理，实际项目中应该有完整的地地区数据
  const regionMap: Record<string, string> = {
    // 省级代码
    '110000': '北京市',
    '310000': '上海市',
    '440000': '广东省',
    
    // 市级代码
    '110100': '北京市',
    '310100': '上海市',
    '440100': '广州市',
    '440300': '深圳市',
    
    // 区级代码
    '110101': '东城区',
    '110102': '西城区',
    '110105': '朝阳区',
    '110106': '丰台区',
    '310101': '黄浦区',
    '310104': '徐汇区',
    '310105': '长宁区',
    '310106': '静安区',
    '440103': '荔湾区',
    '440104': '越秀区',
    '440105': '海珠区',
    '440106': '天河区',
    '440303': '罗湖区',
    '440304': '福田区',
    '440305': '南山区',
    '440306': '宝安区'
  }
  return regionMap[code] || code
}

// 监听弹窗关闭
const handleDialogClose = () => {
  resetAddressForm()
  isEditing.value = false
}

// 生命周期
onMounted(() => {
  loadAddresses()
})
</script>

<style scoped>
.address-page {
  padding: 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: 32px;
  font-weight: 600;
  color: #333;
  margin: 0 0 8px 0;
}

.page-header p {
  font-size: 16px;
  color: #666;
  margin: 0;
}

/* 地址列表样式 */
.address-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.address-card {
  border-radius: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.address-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.address-card.default-address {
  border: 2px solid #67c23a;
}

.address-content {
  padding: 16px;
}

.address-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.receiver-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.receiver-name {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.receiver-phone {
  font-size: 14px;
  color: #666;
}

.address-actions {
  display: flex;
  gap: 8px;
}

.delete-btn {
  color: #f56c6c;
}

.delete-btn:hover {
  color: #f78989;
}

.address-detail {
  margin-top: 8px;
}

.address-text {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  margin: 0 0 4px 0;
}

.postal-code {
  font-size: 12px;
  color: #999;
  margin: 0;
}

/* 新增地址卡片样式 */
.add-address-card {
  border: 2px dashed #dcdfe6;
  background: #fafafa;
}

.add-address-card:hover {
  border-color: #409eff;
  background: #f0f9ff;
}

.add-address-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 120px;
  color: #666;
}

.add-icon {
  font-size: 32px;
  margin-bottom: 8px;
  color: #999;
}

.add-address-content p {
  font-size: 14px;
  margin: 0;
}

/* 弹窗样式 */
.address-dialog {
  border-radius: 12px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .address-list {
    grid-template-columns: 1fr;
  }
  
  .address-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .address-actions {
    align-self: flex-end;
  }
}
</style> 