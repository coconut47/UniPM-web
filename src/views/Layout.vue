<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { changePasswordApi } from '@/api/teacher'

const router = useRouter()
const dialogVisible = ref(false)
const subForm = ref({
  id: '',
  password: '',
  confirmPassword: ''
})

// 退出登录
const logout = () => {
  ElMessageBox.confirm(
    '确定退出登录吗？',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    localStorage.removeItem('loginUser')
    router.push('/login')
  }).catch(() => {})
}

// 修改密码
const cpFormRef = ref()
const openChangePassword = () => {
  if (cpFormRef.value) {
    cpFormRef.value.resetFields()
  }
  subForm.value.password = ''
  subForm.value.confirmPassword = ''
  dialogVisible.value = true
}

const submitChangePassword = async () => {
  if (!cpFormRef.value) {
    ElMessage.error('请填写完整密码信息')
    return
  }
  cpFormRef.value.validate(async (valid) => {
    if (!valid) {
      ElMessage.error('请填写完整密码信息')
      return
    } else {
      const result = await changePasswordApi(subForm.value)
      if (result.code === 200) {
        ElMessage.success(result.msg)
        dialogVisible.value = false
      } else {
        ElMessage.error(result.msg)
      }
    }
  })
}

const rules = ref({
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 32, message: '密码长度应在6到32位之间', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (value === '') {
          callback(new Error('请再次输入密码'))
        } else if (value !== subForm.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ]
})
</script>

<template>
  <div class="common-layout">
    <!-- 头部 -->
    <el-container class="first-container">
      <el-header class="header">
        <div class="header-content">
          <div class="header-left">
            <div class="logo-icon">
              <el-icon :size="22"><School /></el-icon>
            </div>
            <span class="title">XX大学项目管理系统</span>
          </div>
          <div class="right-tools">
            <el-dropdown>
              <span class="user-actions">
                <el-icon :size="18"><User /></el-icon>
                <span class="user-name">用户</span>
                <el-icon :size="14"><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="openChangePassword">
                    <el-icon><EditPen /></el-icon>修改密码
                  </el-dropdown-item>
                  <el-dropdown-item @click="logout" divided>
                    <el-icon><SwitchButton /></el-icon>退出登录
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>

      <el-container class="second-container">
        <!-- 侧边栏 -->
        <el-aside width="240px" class="aside">
          <div class="sidebar-wrapper">
            <div class="sidebar-brand">
              <div class="brand-icon-circle">
                <el-icon :size="24"><School /></el-icon>
              </div>
              <span class="brand-text">项目管理</span>
            </div>
            <el-menu
              router="true"
              class="side-menu"
              :default-active="$route.path"
              background-color="transparent"
              text-color="rgba(255,255,255,0.65)"
              active-text-color="#fff"
            >
              <el-menu-item index="/home">
                <el-icon><HomeFilled /></el-icon>
                <span>个人主页</span>
              </el-menu-item>

              <el-sub-menu index="1">
                <template #title>
                  <el-icon><Menu /></el-icon>
                  <span>项目管理</span>
                </template>
                  <el-menu-item index="/newProject">
                    <el-icon><Promotion /></el-icon>
                    <span>申报项目</span>
                  </el-menu-item>
                  <el-sub-menu index="1-4">
                  <template #title>
                    <el-icon><UserFilled /></el-icon>
                    <span>我的项目</span>
                  </template>
                  <el-menu-item index="/ingProjects">
                    <el-icon><Tools /></el-icon>
                    <span>进行中的项目</span>
                  </el-menu-item>
                  <el-menu-item index="/unpassedProjects">
                    <el-icon><WarningFilled /></el-icon>
                    <span>未通过的项目</span>
                  </el-menu-item>
                  <el-menu-item index="/finishedProjects">
                    <el-icon><SuccessFilled /></el-icon>
                    <span>已完成的项目</span>
                  </el-menu-item>
                </el-sub-menu>
              </el-sub-menu>
            </el-menu>
          </div>
        </el-aside>

        <!-- 主体 -->
        <el-main class="main-content">
          <router-view v-slot="{ Component, route }">
            <transition name="page-fade" mode="out-in">
              <component :is="Component" :key="route.path" />
            </transition>
          </router-view>
        </el-main>
      </el-container>
    </el-container>

    <!-- 修改密码对话框 -->
    <el-dialog 
      title="修改密码" 
      v-model="dialogVisible" 
      width="400px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <el-form :model="subForm" ref="cpFormRef" :rules="rules" label-width="120px">
        <el-form-item label="新密码" prop="password">
          <el-input 
            v-model="subForm.password" 
            placeholder="请输入新密码" 
            clearable 
            style="width: 100%;" 
            type="password" 
          />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input 
            v-model="subForm.confirmPassword" 
            placeholder="请确认新密码" 
            clearable 
            style="width: 100%;" 
            type="password" 
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitChangePassword">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.common-layout {
  height: 100vh;
  overflow: hidden;
}

.first-container {
  height: 100vh;
}

/* Header */
.header {
  padding: 0;
  background: linear-gradient(135deg, #409EFF 0%, #337ECC 100%);
  box-shadow: 0 2px 12px rgba(64, 158, 255, 0.3);
  z-index: 100;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  height: 60px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.title {
  font-size: 20px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 1px;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 6px 14px;
  border-radius: 20px;
  transition: all var(--transition-fast);
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.1);
}

.user-actions:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #fff;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
}

/* Sidebar */
.second-container .aside {
  background: linear-gradient(180deg, #1a2332 0%, #15202b 100%);
  border-right: none;
  box-shadow: 2px 0 20px rgba(0, 0, 0, 0.15);
}

.sidebar-wrapper {
  padding: 0;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 20px 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  margin-bottom: 8px;
}

.brand-icon-circle {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #409EFF, #337ECC);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.brand-text {
  font-size: 15px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 1px;
}

.side-menu {
  border-right: none;
  height: calc(100vh - 60px - 81px);
}

/* Menu items on dark background */
:deep(.el-menu) {
  border-right: none;
  background: transparent;
}

:deep(.el-menu-item) {
  margin: 3px 10px;
  border-radius: 10px;
  padding-left: 18px !important;
  font-weight: 500;
  font-size: 14px;
  color: rgba(255,255,255,0.65) !important;
  position: relative;
  transition: all 0.2s;
}

:deep(.el-menu-item:hover) {
  background-color: rgba(64, 158, 255, 0.12) !important;
  color: rgba(255,255,255,0.9) !important;
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(64, 158, 255, 0.25) 0%, rgba(64, 158, 255, 0.08) 100%) !important;
  color: #fff !important;
  font-weight: 600;
}

:deep(.el-menu-item.is-active::before) {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 22px;
  background: #409EFF;
  border-radius: 0 3px 3px 0;
  box-shadow: 0 0 8px rgba(64, 158, 255, 0.5);
}

:deep(.el-sub-menu__title) {
  margin: 3px 10px;
  border-radius: 10px;
  font-weight: 500;
  color: rgba(255,255,255,0.6) !important;
}

:deep(.el-sub-menu__title:hover) {
  background-color: rgba(64, 158, 255, 0.08) !important;
  color: rgba(255,255,255,0.8) !important;
}

/* Sub-menu children */
:deep(.el-menu--inline) {
  background: rgba(0,0,0,0.15) !important;
  border-radius: 8px;
  margin: 2px 8px;
}

:deep(.el-menu--inline .el-menu-item) {
  padding-left: 48px !important;
  font-size: 13px;
}

/* Content */
.main-content {
  background-color: #F0F2F5;
  padding: 24px;
}
</style>
