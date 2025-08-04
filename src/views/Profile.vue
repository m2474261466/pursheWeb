<template>
  <div class="profile-page">
    <div class="page-header">
      <h1>个人信息</h1>
      <p>管理您的账户信息和设置</p>
    </div>

    <div class="profile-content">
      <!-- 基本信息卡片 -->
      <el-card class="profile-card">
        <template #header>
          <div class="card-header">
            <h3>基本信息</h3>
            <el-button 
              v-if="!isEditing" 
              type="primary" 
              size="small"
              @click="startEdit"
            >
              编辑信息
            </el-button>
            <div v-else class="edit-actions">
              <el-button type="primary" size="small" @click="saveProfile">
                保存
              </el-button>
              <el-button size="small" @click="cancelEdit">
                取消
              </el-button>
            </div>
          </div>
        </template>

        <div class="profile-form">
          <div class="form-row">
            <div class="form-item">
              <label>手机号</label>
              <el-input 
                v-model="profileForm.phone" 
                :disabled="true"
                placeholder="手机号"
              />
            </div>
            
            <div class="form-item">
              <label>公司名称</label>
              <el-input 
                v-model="profileForm.companyName" 
                :disabled="!isEditing"
                placeholder="请输入公司名称"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-item">
              <label>用户类型</label>
              <el-input 
                v-model="profileForm.userTypeText" 
                :disabled="true"
                placeholder="用户类型"
              />
            </div>
            
            <div class="form-item">
              <label>用户编号</label>
              <el-input 
                v-model="profileForm.numericalOrder" 
                :disabled="true"
                placeholder="用户编号"
              />
            </div>
          </div>
        </div>
      </el-card>

      <!-- 密码修改卡片 -->
      <el-card class="profile-card">
        <template #header>
          <h3>修改密码</h3>
        </template>

        <div class="password-form">
          <div class="form-row">
            <div class="form-item">
              <label>当前密码</label>
              <el-input 
                v-model="passwordForm.oldPassword" 
                type="password"
                placeholder="请输入当前密码"
                show-password
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-item">
              <label>新密码</label>
              <el-input 
                v-model="passwordForm.newPassword" 
                type="password"
                placeholder="请输入新密码"
                show-password
              />
            </div>
            
            <div class="form-item">
              <label>确认新密码</label>
              <el-input 
                v-model="passwordForm.confirmPassword" 
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </div>
          </div>

          <div class="form-actions">
            <el-button type="primary" @click="changePassword">
              修改密码
            </el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { post, get } from '@/utils/request'
import { ElMessage } from 'element-plus'

// 用户状态管理
const userStore = useUserStore()

// 响应式数据
const isEditing = ref(false)

// 个人信息表单
const profileForm = reactive({
  phone: '',
  companyName: '',
  userTypeText: '',
  numericalOrder: ''
})

// 密码修改表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 加载用户信息
const loadUserProfile = async () => {
  try {
    // 从用户store获取用户信息
    const user = userStore.userInfo
    if (user && user.numericalOrder) {
      // 调用接口获取最新的用户信息
      const response = await get(`/index/detail/${user.numericalOrder}`)
      if (response.code === 200) {
        const userData = response.data
        // 映射数据到表单
        profileForm.phone = userData.phone || userData.Phone || ''
        profileForm.companyName = userData.companyName || userData.CompanyName || ''
        profileForm.userTypeText = userData.userType === 1 ? '管理员' : '普通用户'
        profileForm.numericalOrder = userData.numericalOrder || userData.NumericalOrder || ''
        
        // 保存完整的用户信息用于后续操作
        userStore.setUserInfo(userData)
        
        console.log('获取用户信息成功:', userData)
        console.log('用户类型:', userData.userType)
      } else {
        ElMessage.error('获取用户信息失败')
      }
    } else {
      // 如果用户信息不存在，尝试重新获取
      await userStore.getUserInfo()
      const updatedUser = userStore.userInfo
      if (updatedUser && updatedUser.numericalOrder) {
        const response = await get(`/index/detail/${updatedUser.numericalOrder}`)
        if (response.code === 200) {
          const userData = response.data
          // 映射数据到表单
          profileForm.phone = userData.phone || userData.Phone || ''
          profileForm.companyName = userData.companyName || userData.CompanyName || ''
          profileForm.userTypeText = userData.userType === 1 ? '管理员' : '普通用户'
          profileForm.numericalOrder = userData.numericalOrder || userData.NumericalOrder || ''
          
          // 保存完整的用户信息用于后续操作
          userStore.setUserInfo(userData)
          
          console.log('重新获取用户信息成功:', userData)
        } else {
          ElMessage.error('获取用户信息失败')
        }
      } else {
        ElMessage.error('获取用户信息失败')
      }
    }
  } catch (error) {
    console.error('加载用户信息失败:', error)
    ElMessage.error('获取用户信息失败')
  }
}

// 开始编辑
const startEdit = () => {
  // 确保表单数据是最新的
  const user = userStore.userInfo
  if (user) {
    profileForm.phone = user.phone || user.Phone || ''
    profileForm.companyName = user.companyName || user.CompanyName || ''
    profileForm.userTypeText = user.userType === 1 ? '管理员' : '普通用户'
    profileForm.numericalOrder = user.numericalOrder || user.NumericalOrder || ''
  }
  isEditing.value = true
}

// 取消编辑
const cancelEdit = () => {
  // 重新加载用户信息，恢复原始数据
  loadUserProfile()
  isEditing.value = false
}

// 保存个人信息
const saveProfile = async () => {
  try {
    const user = userStore.userInfo
    if (!user || !user.numericalOrder) {
      ElMessage.error('用户信息不完整')
      return
    }
    
    const response = await post(`/index/update/${user.numericalOrder}`, {
      phone: profileForm.phone,
      password: '', // 密码修改单独处理
      companyName: profileForm.companyName
    })
    
    if (response.code === 200) {
      ElMessage.success('保存成功')
      isEditing.value = false
      // 重新获取用户信息
      await loadUserProfile()
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  }
}

// 修改密码
const changePassword = async () => {
  // 前端密码校验
  if (!passwordForm.oldPassword) {
    ElMessage.error('请输入当前密码')
    return
  }
  
  if (!passwordForm.newPassword) {
    ElMessage.error('请输入新密码')
    return
  }
  
  if (!passwordForm.confirmPassword) {
    ElMessage.error('请确认新密码')
    return
  }
  
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }
  
  if (passwordForm.newPassword.length < 6) {
    ElMessage.error('密码长度不能少于6位')
    return
  }
  
  if (passwordForm.newPassword.length > 20) {
    ElMessage.error('密码长度不能超过20位')
    return
  }
  
  // 检查新密码是否与旧密码相同
  if (passwordForm.oldPassword === passwordForm.newPassword) {
    ElMessage.error('新密码不能与当前密码相同')
    return
  }
  
  try {
    const user = userStore.userInfo
    if (!user || !user.numericalOrder) {
      ElMessage.error('用户信息不完整')
      return
    }
    
    const response = await post(`/index/update/${user.numericalOrder}`, {
      phone: profileForm.phone,
      password: passwordForm.newPassword,
      companyName: profileForm.companyName
    })
    
    if (response.code === 200) {
      ElMessage.success('密码修改成功')
      // 清空表单
      Object.assign(passwordForm, {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      // 重新获取用户信息
      await loadUserProfile()
    } else {
      ElMessage.error(response.message || '密码修改失败')
    }
  } catch (error) {
    console.error('密码修改失败:', error)
    ElMessage.error('密码修改失败')
  }
}

// 生命周期
onMounted(() => {
  loadUserProfile()
})
</script>

<style scoped>
.profile-page {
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

.profile-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.profile-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
}

.edit-actions {
  display: flex;
  gap: 8px;
}

/* 表单样式 */
.profile-form,
.password-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-item.full-width {
  grid-column: 1 / -1;
}

.form-item label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 安全设置样式 */
.security-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.security-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.security-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.security-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.security-desc {
  font-size: 12px;
  color: #666;
  margin: 0;
}

/* 统计样式 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}

.stat-number {
  font-size: 24px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

/* 验证码输入框样式 */
.code-input {
  display: flex;
  gap: 8px;
}

.code-input .el-input {
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .profile-content {
    grid-template-columns: 1fr;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style> 