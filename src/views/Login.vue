<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import RSACrypto from '@/utils/encryption'
import { loginApi } from '@/api/login'



// 用户类型选项
const userTypes = [
    { label: '普通用户', value: 'user' },
    { label: '管理员用户', value: 'admin' }
]

// 用户登录数据
const user = ref({
    username: '',
    password: '',
    captcha: '', // 验证码
    userType: 'user' // 默认选择普通用户
})

// 验证码图片URL

const router = useRouter()
const captchaUrl = ref('')
// 生成随机验证码
const generateCaptcha = () => {
  // 生成4位随机数字验证码
  const chars = '0123456789';
  let captcha = '';
  for (let i = 0; i < 4; i++) {
    captcha += chars.charAt(Math.floor(Math.random() * 10));
  }
  // 将验证码存储到localStorage，供后续验证使用
  localStorage.setItem('captcha', captcha);
  // 创建一个简单的canvas图像作为验证码图片
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 40;
  const ctx = canvas.getContext('2d');
  
  // 绘制背景
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // 绘制干扰线
  ctx.strokeStyle = '#ccc';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
  }
  
  // 绘制验证码文字
  ctx.font = 'bold 20px Arial';
  ctx.fillStyle = '#333';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(captcha, canvas.width / 2, canvas.height / 2);
  
  captchaUrl.value = canvas.toDataURL('image/png');
}

// 登录提交
const loginConfirm = async () => {
    if (!user.value.username || !user.value.password) {
        ElMessage.warning('请输入用户名和密码')
        return
    }
    
    if (!user.value.captcha) {
        ElMessage.warning('请输入验证码')
        return
    }
    
    try {
        // 验证验证码是否正确（不区分大小写）
        const storedCaptcha = localStorage.getItem('captcha');
        if (user.value.captcha.toLowerCase() !== storedCaptcha?.toLowerCase()) {
            ElMessage.error('验证码错误')
            generateCaptcha() // 重新生成验证码
            return
        }
        
        const loginData = {
            ...user.value,
            timestamp: Date.now(),
        }
        // 使用RSA加密密码
        const encryptedPassword = RSACrypto.encryptPassword(loginData.password)
        loginData.password = encryptedPassword

        const result = await loginApi(loginData)
        if (result.code == 200) {
            ElMessage.success('登录成功！')
            localStorage.setItem('loginUser', JSON.stringify(result.data))
            if(user.value.userType === 'admin'){
                router.push('/admin')
            }else{
                router.push('/layout')
            }
            clear()
        } else {
            ElMessage.error('请输入正确的用户名或密码以及正确的用户类型')
            generateCaptcha() // 重新生成验证码
        }
    } catch (error) {
        ElMessage.error('登录失败，请稍后重试')
        console.log('登录失败', error)
        generateCaptcha() // 重新生成验证码
    }
}

// 清空表单
const clear = () => {
    user.value = {
        username: '',
        password: '',
        captcha: '',
        userType: 'user' // 清空时重置为普通用户
    }
    generateCaptcha()
}


onMounted(async() => {
    generateCaptcha()
    try{
        await RSACrypto.getPublicKey()
    }catch(error){
        ElMessage.error('安全模块初始化失败')
    }
    
    
})



</script>

<template>
    <div class="login-page">
        <!-- 左侧品牌区域 -->
        <div class="brand-panel">
            <div class="brand-overlay"></div>
            <div class="brand-content">
                <div class="brand-icon">
                    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="48" height="48" rx="12" fill="rgba(255,255,255,0.2)"/>
                        <path d="M14 34L24 14L34 34H14Z" stroke="white" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
                        <rect x="19" y="28" width="10" height="6" rx="1" fill="rgba(255,255,255,0.6)"/>
                    </svg>
                </div>
                <h1 class="brand-title">XX大学</h1>
                <h2 class="brand-subtitle">项目管理系统</h2>
                <p class="brand-desc">高效管理科研项目申报、审批与经费</p>
                <div class="brand-shapes">
                    <span class="bs bs-1"></span>
                    <span class="bs bs-2"></span>
                    <span class="bs bs-3"></span>
                </div>
            </div>
        </div>

        <!-- 右侧登录区域 -->
        <div class="login-panel">
            <div class="login-card">
                <div class="card-header">
                    <h1 class="title">登录系统</h1>
                    <p class="subtitle">欢迎回来，请登录您的账户</p>
                </div>

                <el-form :model="user" class="login-form" label-width="80px">

                    <el-form-item label="用户名">
                        <el-input
                            v-model="user.username"
                            placeholder="请输入用户名"
                            size="large"
                            prefix-icon="User"
                            clearable
                        />
                    </el-form-item>

                    <el-form-item label="密码">
                        <el-input
                            v-model="user.password"
                            type="password"
                            placeholder="请输入密码"
                            size="large"
                            prefix-icon="Lock"
                            show-password
                            clearable
                        />
                    </el-form-item>

                    <el-form-item label="验证码">
                        <div class="captcha-container">
                            <el-input
                                v-model="user.captcha"
                                placeholder="请输入验证码"
                                size="large"
                                maxlength="4"
                                @keyup.enter="loginConfirm"
                            />
                            <img
                                :src="captchaUrl"
                                alt="验证码"
                                class="captcha-img"
                                @click="generateCaptcha"
                            />
                        </div>
                    </el-form-item>

                    <el-form-item label="用户类型">
                        <el-radio-group v-model="user.userType" size="large">
                            <el-radio-button
                                v-for="type in userTypes"
                                :key="type.value"
                                :label="type.value"
                            >
                                {{ type.label }}
                            </el-radio-button>
                        </el-radio-group>
                    </el-form-item>

                    <div class="form-actions">
                        <el-button
                            type="primary"
                            size="large"
                            @click="loginConfirm"
                            class="login-btn"
                        >
                            登录
                        </el-button>
                        <el-button
                            size="large"
                            @click="clear"
                            class="clear-btn"
                        >
                            清空
                        </el-button>
                    </div>
                </el-form>

                <div class="card-footer">
                    <p class="footer-text">XX大学项目管理系统 v1.0</p>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.login-page {
  display: flex;
  min-height: 100vh;
  overflow: hidden;
}

/* ========== 左侧品牌面板 ========== */
.brand-panel {
  flex: 0 0 45%;
  background: linear-gradient(160deg, #1a73e8 0%, #0d47a1 40%, #051e3e 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.brand-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 80%, rgba(64, 158, 255, 0.3) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(100, 180, 255, 0.2) 0%, transparent 50%);
}

.brand-content {
  position: relative;
  z-index: 2;
  text-align: center;
  color: #fff;
  padding: 40px;
}

.brand-icon {
  margin-bottom: 24px;
  display: inline-block;
}

.brand-title {
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 4px;
  margin: 0 0 8px;
}

.brand-subtitle {
  font-size: 20px;
  font-weight: 400;
  letter-spacing: 6px;
  margin: 0 0 24px;
  opacity: 0.9;
}

.brand-desc {
  font-size: 14px;
  opacity: 0.7;
  line-height: 1.8;
  max-width: 300px;
  margin: 0 auto;
}

.brand-shapes {
  margin-top: 40px;
  display: flex;
  gap: 16px;
  justify-content: center;
}

.bs {
  display: block;
  border-radius: 50%;
  background: rgba(255,255,255,0.1);
  animation: float 6s ease-in-out infinite;
}

.bs-1 { width: 8px; height: 8px; animation-delay: 0s; }
.bs-2 { width: 12px; height: 12px; animation-delay: 1s; }
.bs-3 { width: 6px; height: 6px; animation-delay: 2s; }

@keyframes float {
  0%, 100% { transform: translateY(0); opacity: 0.4; }
  50% { transform: translateY(-12px); opacity: 1; }
}

/* ========== 右侧登录面板 ========== */
.login-panel {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F5F7FA;
  padding: 40px;
}

.login-card {
  background: #fff;
  border-radius: 20px;
  padding: 48px 40px 36px;
  box-shadow:
    0 4px 6px rgba(0, 0, 0, 0.04),
    0 10px 30px rgba(0, 0, 0, 0.06);
  width: 440px;
  max-width: 100%;
}

.card-header {
  text-align: center;
  margin-bottom: 36px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}

.subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

/* 表单样式 */
.login-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #303133;
}

/* 单选按钮组 */
.login-form :deep(.el-radio-group) {
  width: 100%;
  display: flex;
  gap: 8px;
}

.login-form :deep(.el-radio-button) {
  flex: 1;
}

.login-form :deep(.el-radio-button__inner) {
  width: 100%;
  border-radius: 8px;
  border: 1px solid #DCDFE6;
  background: #F5F7FA;
  color: #606266;
  transition: all 0.3s ease;
}

.login-form :deep(.el-radio-button__inner:hover) {
  border-color: #409EFF;
  color: #409EFF;
}

.login-form :deep(.el-radio-button.is-active .el-radio-button__inner) {
  background: linear-gradient(135deg, #409EFF 0%, #337ECC 100%);
  border-color: #409EFF;
  color: #fff;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

/* 输入框 */
.login-form :deep(.el-input__wrapper) {
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: all 0.2s;
}

.login-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
}

.login-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.15);
}

/* 验证码 */
.captcha-container {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-img {
  width: 110px;
  height: 42px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid #DCDFE6;
  object-fit: cover;
  transition: all 0.2s;
}

.captcha-img:hover {
  border-color: #409EFF;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
}

/* 按钮 */
.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 32px;
}

.login-btn {
  flex: 1;
  border-radius: 10px;
  background: linear-gradient(135deg, #409EFF 0%, #337ECC 100%);
  border: none;
  font-weight: 600;
  font-size: 15px;
  height: 44px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.clear-btn {
  flex: 1;
  border-radius: 10px;
  border: 1px solid #DCDFE6;
  color: #606266;
  font-weight: 500;
  height: 44px;
  transition: all 0.3s ease;
}

.clear-btn:hover {
  border-color: #409EFF;
  color: #409EFF;
}

/* 底部 */
.card-footer {
  text-align: center;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid #F0F0F0;
}

.footer-text {
  font-size: 12px;
  color: #C0C4CC;
  margin: 0;
}

/* 响应式 */
@media (max-width: 768px) {
  .brand-panel {
    display: none;
  }

  .login-panel {
    padding: 20px;
  }

  .login-card {
    padding: 32px 24px 24px;
  }
}
</style>