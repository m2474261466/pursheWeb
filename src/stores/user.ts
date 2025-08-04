/**
 * 用户状态管理
 * 管理用户登录状态、用户信息、权限等
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { jwtUtils } from '@/utils/request'
import { post, get } from '@/utils/request'
import { API_ROUTES } from '@/config/api'
import { ElMessage } from 'element-plus'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>(jwtUtils.getToken() || '')
  const refreshToken = ref<string>(jwtUtils.getRefreshToken() || '')
  const userInfo = ref<any>(null)
  const userStats = ref({
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    totalSpent: 0
  })

  // 计算属性
  const isLoggedIn = computed(() => !!token.value)
  
  const isAdmin = computed(() => {
    // 检查多种可能的管理员标识
    const user = userInfo.value
    if (!user) return false
    
    // 根据UserType判断：1为管理员，0为普通用户
    if (user.userType === 1 || user.UserType === 1) return true
    
    // 兼容其他可能的字段名
    if (user.role === 'admin' || user.role === 'Admin') return true
    if (user.isAdmin === true || user.isAdmin === 'true') return true
    if (user.admin === true || user.admin === 'true') return true
    
    // 检查用户类型
    if (user.userType === 'admin' || user.userType === 'Admin') return true
    if (user.type === 'admin' || user.type === 'Admin') return true
    
    // 检查权限字段
    if (user.permissions && Array.isArray(user.permissions)) {
      if (user.permissions.includes('admin') || user.permissions.includes('Admin')) return true
    }
    
    // 检查角色数组
    if (user.roles && Array.isArray(user.roles)) {
      if (user.roles.includes('admin') || user.roles.includes('Admin')) return true
    }
    
    return false
  })
  
  const username = computed(() => userInfo.value?.username || '')
  
  const nickname = computed(() => userInfo.value?.nickname || userInfo.value?.username || '')
  
  const avatar = computed(() => userInfo.value?.avatar || '')

  // 方法
  const setUserToken = (newToken: string) => {
    token.value = newToken
    jwtUtils.setToken(newToken)
  }

  const setUserRefreshToken = (newRefreshToken: string) => {
    refreshToken.value = newRefreshToken
    jwtUtils.setRefreshToken(newRefreshToken)
  }

  const setUserInfo = (info: any) => {
    userInfo.value = info
    jwtUtils.setUserInfo(info)
  }

  const setUserStats = (stats: any) => {
    userStats.value = { ...userStats.value, ...stats }
  }

  const getUserInfo = async () => {
    try {
      // 从本地存储获取用户信息
      const savedUserInfo = jwtUtils.getUserInfo()
      if (savedUserInfo) {
        userInfo.value = savedUserInfo
      }
      
      // 如果有token，可以调用接口获取最新用户信息
      if (token.value) {
        // 这里可以调用获取用户信息的接口
        // const response = await get(API_ROUTES.USER_INFO)
        // if (response.code === 200) {
        //   setUserInfo(response.data)
        // }
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  // 用户登录
  const login = async (loginForm: { phone: string; password: string }) => {
    try {
      const response = await post(API_ROUTES.LOGIN, loginForm)
      
      if (response.code === 200) {
        // 后端可能只返回token，没有返回用户信息
        let newToken = ''
        let newRefreshToken = ''
        let userData = null
        
        if (typeof response.data === 'string') {
          // 如果返回的是字符串，说明只返回了token
          newToken = response.data
        } else if (response.data && typeof response.data === 'object') {
          // 如果返回的是对象，尝试获取token和用户信息
          newToken = response.data.token || response.data.Token || ''
          newRefreshToken = response.data.refreshToken || response.data.RefreshToken || ''
          userData = response.data.userInfo || response.data.UserInfo || response.data
        }
        
        // 设置令牌
        setUserToken(newToken)
        if (newRefreshToken) {
          setUserRefreshToken(newRefreshToken)
        }
        
        // 如果没有用户信息，尝试从JWT token中解析获取用户信息
        if (!userData && newToken) {
          try {
            // 解析JWT token获取用户信息
            const tokenPayload = JSON.parse(atob(newToken.split('.')[1]))
            userData = {
              recordID: tokenPayload.nameid,
              phone: tokenPayload.name,
              companyName: tokenPayload.CompanyName || tokenPayload.companyName,
              userType: parseInt(tokenPayload.UserType) || 0,
              numericalOrder: tokenPayload.NumericalOrder || tokenPayload.numericalOrder
            }
            
            console.log('从JWT token解析的用户信息:', userData)
          } catch (error) {
            console.error('解析JWT token失败:', error)
            // 如果解析失败，创建一个基本的用户信息
            userData = {
              phone: loginForm.phone,
              companyName: '用户',
              userType: 0 // 默认为普通用户
            }
          }
        }
        
        // 设置用户信息
        setUserInfo(userData)
        
        // 如果有numericalOrder，获取完整的用户信息
        if (userData && userData.numericalOrder) {
          try {
            const userDetailResponse = await get(`/index/detail/${userData.numericalOrder}`)
            if (userDetailResponse.code === 200 && userDetailResponse.data) {
              // 更新用户信息
              setUserInfo(userDetailResponse.data)
              console.log('获取到完整用户信息:', userDetailResponse.data)
            }
          } catch (error) {
            console.error('获取用户详情失败:', error)
          }
        }
        
        // 打印调试信息
        console.log('登录成功，用户信息:', userData)
        console.log('Token:', newToken)
        console.log('是否为管理员:', isAdmin.value)
        
        ElMessage.success('登录成功')
        return { success: true, data: response.data }
      } else {
        ElMessage.error(response.message || '登录失败')
        return { success: false, message: response.message }
      }
    } catch (error: any) {
      console.error('登录失败:', error)
      ElMessage.error(error.message || '登录失败')
      return { success: false, message: error.message }
    }
  }

  // 用户注册
  const register = async (registerForm: { phone: string; password: string; companyName: string; inviteCode: string }) => {
    try {
      const response = await post(API_ROUTES.REGISTER, registerForm)
      
      if (response.code === 200) {
        ElMessage.success('注册成功')
        return { success: true, data: response.data }
      } else {
        ElMessage.error(response.message || '注册失败')
        return { success: false, message: response.message }
      }
    } catch (error: any) {
      console.error('注册失败:', error)
      ElMessage.error(error.message || '注册失败')
      return { success: false, message: error.message }
    }
  }

  const logout = () => {
    // 清除状态
    token.value = ''
    refreshToken.value = ''
    userInfo.value = null
    userStats.value = {
      totalOrders: 0,
      completedOrders: 0,
      pendingOrders: 0,
      totalSpent: 0
    }
    
    // 清除本地存储
    jwtUtils.removeToken()
    jwtUtils.removeRefreshToken()
  }

  const updateUserInfo = (newInfo: any) => {
    setUserInfo({ ...userInfo.value, ...newInfo })
  }

  const updateUserStats = (newStats: any) => {
    setUserStats(newStats)
  }

  // 权限检查方法
  const hasPermission = (permission: string) => {
    if (!userInfo.value) return false
    
    // 管理员拥有所有权限
    if (isAdmin.value) return true
    
    // 检查用户权限列表
    const permissions = userInfo.value.permissions || []
    return permissions.includes(permission)
  }

  const hasRole = (role: string) => {
    if (!userInfo.value) return false
    
    const roles = userInfo.value.roles || []
    return roles.includes(role)
  }

  // 初始化
  const init = async () => {
    if (token.value) {
      await getUserInfo()
    }
  }

  return {
    // 状态
    token,
    refreshToken,
    userInfo,
    userStats,
    
    // 计算属性
    isLoggedIn,
    isAdmin,
    username,
    nickname,
    avatar,
    
    // 方法
    setUserToken,
    setUserRefreshToken,
    setUserInfo,
    setUserStats,
    getUserInfo,
    login,
    register,
    logout,
    updateUserInfo,
    updateUserStats,
    hasPermission,
    hasRole,
    init
  }
}) 