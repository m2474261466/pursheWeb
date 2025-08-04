<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-content">
        <div class="footer-links">
          <a href="#" @click.prevent="goToHome" class="footer-link">关于我们</a>
          <a href="#" @click.prevent="goToUserGuide" class="footer-link">隐私政策</a>
          <a href="#" @click.prevent="goToUserGuide" class="footer-link">服务条款</a>
          <a href="#" @click.prevent="showContactQR" class="footer-link">联系我们</a>
        </div>
        <div class="footer-info">
          <p class="copyright">© 2024 印刷商城系统. 保留所有权利.</p>
          <p class="icp-info">
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">
              京ICP备12345678号-1
            </a>
          </p>
          <p class="police-info">
            <a href="http://www.beian.gov.cn/" target="_blank" rel="noopener">
              京公网安备 11010502030123号
            </a>
          </p>
        </div>
      </div>
    </div>

    <!-- 联系我们二维码弹窗 -->
    <el-dialog v-model="showContactDialog" title="联系我们" width="400px" center>
      <div class="contact-dialog-content">
        <div class="qr-section">
          <h4>客服QQ</h4>
          <img :src="serviceQRCode" alt="客服QQ二维码" class="contact-qr-code" />
          <p class="qr-tip">扫码添加客服QQ</p>
        </div>
        <div class="contact-info">
          <div class="contact-item">
            <el-icon><Phone /></el-icon>
            <span>199 1617 2377</span>
          </div>
          <div class="contact-item">
            <el-icon><Message /></el-icon>
            <span>QQ：1413617</span>
          </div>
          <div class="contact-item">
            <el-icon><Location /></el-icon>
            <span>北京市朝阳区xxx街道xxx号</span>
          </div>
        </div>
      </div>
    </el-dialog>
  </footer>
</template>

<script setup lang="ts">
/**
 * 通用底部组件
 * 包含网站链接和联系我们功能
 */

import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Phone, Message, Location } from '@element-plus/icons-vue'
import { usePaymentStore } from '@/stores/payment'

// 路由
const router = useRouter()

// 支付配置store
const paymentStore = usePaymentStore()

// 响应式数据
const showContactDialog = ref(false)
const serviceQRCode = ref('')

// 方法
const goToHome = () => {
  router.push('/')
}

const goToUserGuide = () => {
  router.push('/user-guide')
}

const showContactQR = () => {
  showContactDialog.value = true
}

// 生命周期
onMounted(async () => {
  // 加载支付配置
  await paymentStore.loadPaymentConfig()
  serviceQRCode.value = paymentStore.paymentConfig.customerServiceQRCode
})
</script>

<style scoped>
/* 页脚样式 */
.site-footer {
  background: #2c3e50;
  color: white;
  padding: 40px 0 20px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.footer-links {
  display: flex;
  gap: 24px;
}

.footer-link {
  color: #bdc3c7;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-link:hover {
  color: white;
}

.footer-info {
  text-align: right;
}

.footer-info p {
  margin: 8px 0;
  font-size: 14px;
  color: #bdc3c7;
}

.footer-info a {
  color: #bdc3c7;
  text-decoration: none;
  transition: color 0.3s ease;
}

.footer-info a:hover {
  color: white;
}

/* 联系弹窗样式 */
.contact-dialog-content {
  text-align: center;
}

.qr-section {
  margin-bottom: 24px;
}

.qr-section h4 {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 16px 0;
}

.contact-qr-code {
  width: 133px;
  height: 200px;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
  margin: 0 auto 12px;
}

.qr-tip {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.contact-info {
  text-align: left;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px 0;
}

.contact-item .el-icon {
  font-size: 16px;
  color: #667eea;
  width: 20px;
}

.contact-item span {
  font-size: 14px;
  color: #333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .footer-content {
    flex-direction: column;
    text-align: center;
  }
  
  .footer-info {
    text-align: center;
  }
}
</style> 