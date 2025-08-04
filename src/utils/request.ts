/**
 * HTTP请求工具模块
 * 封装axios，提供统一的请求接口
 */

import axios from 'axios'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import { ElMessage } from 'element-plus'
import { API_CONFIG, JWT_CONFIG } from '@/config/api'

// 创建axios实例
const request = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 添加认证token
    const token = localStorage.getItem(JWT_CONFIG.TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response: AxiosResponse) => {
    // 直接返回响应数据，而不是整个response对象
    return response.data
  },
  (error) => {
    console.error('请求错误:', error)
    
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          ElMessage.error('登录已过期，请重新登录')
          localStorage.removeItem(JWT_CONFIG.TOKEN_KEY)
          localStorage.removeItem(JWT_CONFIG.USER_INFO_KEY)
          window.location.href = '/login'
          break
        case 403:
          ElMessage.error('没有权限访问')
          break
        case 404:
          ElMessage.error('请求的资源不存在')
          break
        case 500:
          ElMessage.error('服务器内部错误')
          break
        default:
          ElMessage.error(data?.message || '请求失败')
      }
    } else {
      ElMessage.error('网络连接失败')
    }
    
    return Promise.reject(error)
  }
)

// 导出HTTP方法
export const get = (url: string, params?: any, config?: AxiosRequestConfig): Promise<any> => {
  return request.get(url, { params, ...config })
}

export const post = (url: string, data?: any, config?: AxiosRequestConfig): Promise<any> => {
  return request.post(url, data, config)
}

export const put = (url: string, data?: any, config?: AxiosRequestConfig): Promise<any> => {
  return request.put(url, data, config)
}

export const del = (url: string, config?: AxiosRequestConfig): Promise<any> => {
  return request.delete(url, config)
}

// 文件上传方法
export const upload = (url: string, formData: FormData, config?: AxiosRequestConfig): Promise<any> => {
  return request.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    ...config
  })
}

// 公开请求方法（不需要认证）
export const publicGet = (url: string, params?: any, config?: AxiosRequestConfig): Promise<any> => {
  return request.get(url, { 
    params, 
    ...config,
    headers: {
      ...config?.headers,
      Authorization: undefined // 移除认证头
    }
  })
}

export const publicPost = (url: string, data?: any, config?: AxiosRequestConfig): Promise<any> => {
  return request.post(url, data, {
    ...config,
    headers: {
      ...config?.headers,
      Authorization: undefined // 移除认证头
    }
  })
}

// JWT工具类
export const jwtUtils = {
  getToken: () => localStorage.getItem(JWT_CONFIG.TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(JWT_CONFIG.TOKEN_KEY, token),
  removeToken: () => localStorage.removeItem(JWT_CONFIG.TOKEN_KEY),
  
  getRefreshToken: () => localStorage.getItem(JWT_CONFIG.REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string) => localStorage.setItem(JWT_CONFIG.REFRESH_TOKEN_KEY, token),
  removeRefreshToken: () => localStorage.removeItem(JWT_CONFIG.REFRESH_TOKEN_KEY),
  
  getUserInfo: () => {
    const info = localStorage.getItem(JWT_CONFIG.USER_INFO_KEY)
    return info ? JSON.parse(info) : null
  },
  setUserInfo: (info: any) => localStorage.setItem(JWT_CONFIG.USER_INFO_KEY, JSON.stringify(info)),
  removeUserInfo: () => localStorage.removeItem(JWT_CONFIG.USER_INFO_KEY),
  
  clearAll: () => {
    localStorage.removeItem(JWT_CONFIG.TOKEN_KEY)
    localStorage.removeItem(JWT_CONFIG.REFRESH_TOKEN_KEY)
    localStorage.removeItem(JWT_CONFIG.USER_INFO_KEY)
  }
}

// 默认导出
export default request
