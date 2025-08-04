/**
 * API配置文件
 * 统一管理接口地址前缀和请求配置
 * 根据后端接口文档进行配置
 */

// 接口基础地址配置
export const API_CONFIG = {
  // 开发环境接口地址 - 使用相对路径，通过Vite代理处理HTTPS
  BASE_URL: '', // 使用相对路径，让Vite代理处理HTTPS
  // 超时时间（毫秒）
  TIMEOUT: 10000,
  // 请求头配置
  HEADERS: {
    'Content-Type': 'application/json',
  }
}

// JWT令牌配置
export const JWT_CONFIG = {
  // 令牌存储键名
  TOKEN_KEY: 'quotation_token',
  // 刷新令牌键名
  REFRESH_TOKEN_KEY: 'quotation_refresh_token',
  // 用户信息键名
  USER_INFO_KEY: 'quotation_user_info',
}

// API路由配置
export const API_ROUTES = {
  // 用户相关
  LOGIN: '/index/user',
  REGISTER: '/index/create',
  USER_UPDATE: '/index/update',
  USER_DETAIL: '/index/detail',
  USER_LIST: '/index/list',
  USERS: '/index/list',
  CREATE_USER: '/index/create',
  UPDATE_USER: '/index/update',
  DELETE_USER: '/index/delete',
  USERS_BATCH_DELETE: '/index/delete/batch',
  
  // 订单相关
  ORDER_LIST: '/order/get',
  ORDER_DETAIL: '/order/detail',
  ORDER_CREATE: '/order/create',
  ORDER_UPDATE: '/order/update',
  ORDER_DELETE: '/order/delete',
  ORDER_CONFIRM: '/order/confirm',
  ORDER_SHIP: '/order/ship',
  ORDER_CANCEL: '/order/cancel',
  ORDER_BATCH_STATUS: '/order/batch/setstatus',
  
  // 商品相关
  PRODUCT_LIST: '/product/management/list',
  PRODUCT_DETAIL: '/product/management/detail',
  PRODUCT_CREATE: '/product/management/create',
  PRODUCT_UPDATE: '/product/management/edit',
  PRODUCT_DELETE: '/product/management/delete',
  PRODUCTS: '/product/management/list',
  CREATE_PRODUCT: '/product/management/create',
  UPDATE_PRODUCT: '/product/management/edit',
  DELETE_PRODUCT: '/product/management/delete',
  BATCH_DELETE_PRODUCTS: '/product/management/batch/delete',
  PRODUCT_OPTIONS: '/product/management/options',
  PRODUCT_OPTIONS_SET: '/product/management/options/set',
  
  // 公开商品接口（无需认证）
  PUBLIC_PRODUCTS: '/product/management/public/list',
  PUBLIC_PRODUCT_DETAIL: '/product/management/public/detail',
  
  // 地址相关
  ADDRESS_LIST: '/address/list',
  ADDRESS_CREATE: '/address/create',
  ADDRESS_UPDATE: '/address/update',
  ADDRESS_DELETE: '/address/delete',
  ADDRESSES: '/address/list',
  ADDRESS_DETAIL: '/address/detail',
  ADDRESS_SET_DEFAULT: '/address/setdefault',
  CREATE_ADDRESS: '/address/create',
  UPDATE_ADDRESS: '/address/update',
  DELETE_ADDRESS: '/address/delete',
  
  // 文件上传
  FILE_UPLOAD: '/file/upload',
  FILE_UPLOAD_IMAGE: '/file/upload/image',
  FILE_DELETE: '/file/delete',
  UPLOAD_FILE: '/file/upload',
  
  // 公告相关
  ANNOUNCEMENTS: '/announcement/list',
  ANNOUNCEMENT_DETAIL: '/announcement/detail',
  ANNOUNCEMENT_CREATE: '/announcement/create',
  ANNOUNCEMENT_UPDATE: '/announcement/update',
  ANNOUNCEMENT_DELETE: '/announcement/delete',
  CREATE_ANNOUNCEMENT: '/announcement/create',
  UPDATE_ANNOUNCEMENT: '/announcement/update',
  DELETE_ANNOUNCEMENT: '/announcement/delete',
  BATCH_DELETE_ANNOUNCEMENTS: '/announcement/batch/delete',
  
  // 分类相关
  CATEGORY_LIST: '/Category/get',
  CATEGORY_CREATE: '/Category/create',
  CATEGORY_UPDATE: '/Category/update',
  CATEGORY_DELETE: '/Category/delete',
  CATEGORIES: '/Category/get',
  
  // 通知相关
  NOTIFICATIONS: '/notification/get',
  NOTIFICATION_CREATE: '/notification/create',
  NOTIFICATION_UPDATE: '/notification/update',
  NOTIFICATION_DELETE: '/notification/delete',
  NOTIFICATION_SET: '/notification/set',
  
  // 邀请码相关
  INVITE_CODES: '/api/InviteCode/list',
  INVITE_CODE_CREATE: '/api/InviteCode/create',
  INVITE_CODE_UPDATE: '/api/InviteCode/update',
  INVITE_CODE_DELETE: '/api/InviteCode/delete',
  INVITE_CODE_BATCH_DELETE: '/api/InviteCode/delete/batch',
  INVITE_CODE_VALIDATE: '/api/InviteCode/validate',
  INVITE_CODE_USE: '/api/InviteCode/use',
  
  // 统计相关
  STATISTICS_SALES: '/api/Statistics/sales',
  STATISTICS_USERS: '/api/Statistics/users',
  STATISTICS_PRODUCTS: '/api/Statistics/products',
  STATISTICS_DAILY: '/api/Statistics/daily',
  STATISTICS_GENERATE: '/api/Statistics/generate',
  STATISTICS_REALTIME: '/api/Statistics/realtime',
  STATISTICS_OVERVIEW: '/api/Statistics/overview',
  
  // 支付配置
  PAYMENT_CONFIG: '/paymentconfig/get',
  PAYMENT_CONFIG_UPDATE: '/paymentconfig/update',
  
  // 价格计算
  PRICE_CALCULATION: '/api/PriceCalculation/calculate',
  PRICE_CALCULATION_BATCH: '/api/PriceCalculation/calculate/batch',
  PRICE_PRODUCT_OPTIONS: '/api/PriceCalculation/options',
  PRICE_VALIDATE_OPTIONS: '/api/PriceCalculation/validate',
  
  // 用户须知
  USER_GUIDE_LIST: '/userguide/list',
  USER_GUIDE_DETAIL: '/userguide/detail',
  USER_GUIDE_CATEGORIES: '/userguide/categories',
  USER_GUIDE_CREATE: '/userguide/create',
  USER_GUIDE_UPDATE: '/userguide/update',
  USER_GUIDE_DELETE: '/userguide/delete'
}

// 响应状态码配置
export const RESPONSE_CODES = {
  SUCCESS: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
}

// 订单状态配置
export const ORDER_STATUS = {
  PENDING_PAYMENT: 0,    // 待支付
  PENDING_CONFIRM: 1,    // 待确认
  PENDING_SHIP: 2,       // 待发货
  SHIPPED: 3,            // 已发货
  COMPLETED: 4,          // 已完成
  CANCELLED: 5,          // 已取消
}

// 订单状态文本映射
export const ORDER_STATUS_TEXT = {
  [ORDER_STATUS.PENDING_PAYMENT]: '待支付',
  [ORDER_STATUS.PENDING_CONFIRM]: '待确认',
  [ORDER_STATUS.PENDING_SHIP]: '待发货',
  [ORDER_STATUS.SHIPPED]: '已发货',
  [ORDER_STATUS.COMPLETED]: '已完成',
  [ORDER_STATUS.CANCELLED]: '已取消',
}

// 支付类型配置
export const PAYMENT_TYPES = {
  ALIPAY: '支付宝',
  WECHAT: '微信支付',
}

// 文件上传配置
export const UPLOAD_CONFIG = {
  // 支持的文件格式
  SUPPORTED_FORMATS: {
    IMAGE: ['jpg', 'jpeg', 'png', 'gif'],
    COMPRESSED: ['zip', 'rar', '7z', 'tar', 'gz'],
  },
  // 文件大小限制（字节）
  MAX_SIZE: {
    IMAGE: 10 * 1024 * 1024,      // 10MB
    COMPRESSED: 100 * 1024 * 1024, // 100MB
  }
}