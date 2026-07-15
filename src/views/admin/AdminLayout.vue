<script setup>
import { ref,onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {ElMessageBox,ElMessage} from 'element-plus'
const router = useRouter()
const user=ref('')

onMounted(()=>{
})

// 退出登录
const logout=()=>{
  // 确认退出登录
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
    user.value=''
    router.push('/login')
  }).catch(() => {
    
  })
}
</script>

<template>
  <div class="common-layout">
    <!-- 头部 -->
    <el-container class="first-container">
      <el-header class="header">
        <div class="header-content">
          <div class="header-left">
            <div class="logo-icon">
              <el-icon :size="22"><Management /></el-icon>
            </div>
            <span class="title">XX大学项目管理系统 - 管理员</span>
          </div>
          <div class="right-tools">
            <el-button
              class="logout-btn"
              :icon="SwitchButton"
              @click="logout"
              round
            >
              管理员退出
            </el-button>
          </div>
        </div>
      </el-header>

      <el-container class="second-container">
      <!-- 侧边栏 -->
        <el-aside width="240px" class="aside">
          <div class="sidebar-wrapper">
            <div class="sidebar-brand">
              <div class="brand-icon-circle">
                <el-icon :size="24"><Management /></el-icon>
              </div>
              <span class="brand-text">管理后台</span>
            </div>
            <el-menu
              router="true"
              class="side-menu"
              :default-active="$route.path"
              :collapse="false"
              background-color="transparent"
              text-color="rgba(255,255,255,0.65)"
              active-text-color="#fff"
            >
              <el-menu-item index="/AdminHome">
                <el-icon><HomeFilled /></el-icon>
                <span>概览</span>
              </el-menu-item>

              <el-sub-menu index="1">
                <template #title>
                  <el-icon><Opportunity /></el-icon>
                  <span>工作</span>
                </template>
                  <el-menu-item index="/projectsApproval">
                    <el-icon><List /></el-icon>
                    <span>审批项目</span>
                  </el-menu-item>
                  <el-menu-item index="/fundsApproval">
                    <el-icon><Coin /></el-icon>
                    <span>审批经费</span>
                  </el-menu-item>
              </el-sub-menu>
              <el-sub-menu index="2">
                <template #title>
                  <el-icon><Menu /></el-icon>
                  <span>管理</span>
                </template>
                  <el-menu-item index="/manageProjects">
                    <el-icon><Checked /></el-icon>
                    <span>查看所有项目</span>
                  </el-menu-item>
                  <el-menu-item index="/fundsLogs">
                    <el-icon><TrendCharts /></el-icon>
                    <span>资金流水记录</span>
                  </el-menu-item>
                  <el-menu-item index="/budget">
                    <el-icon><PieChart /></el-icon>
                    <span>经费预算管理</span>
                  </el-menu-item>
                  <el-menu-item index="/projectsLogs">
                    <el-icon><Management /></el-icon>
                    <span>项目管理记录</span>
                  </el-menu-item>
                  <el-menu-item index="/account">
                    <el-icon><Management /></el-icon>
                    <span>账号管理</span>
                  </el-menu-item>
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
  background: linear-gradient(135deg, #D9534F 0%, #C9302C 100%);
  box-shadow: 0 2px 12px rgba(217, 83, 79, 0.3);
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

.right-tools {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logout-btn {
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: #fff;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
  color: #fff;
}

/* Sidebar */
.second-container .aside {
  background: linear-gradient(180deg, #2d1414 0%, #1f0e0e 100%);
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
  background: linear-gradient(135deg, #D9534F, #C9302C);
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
  background-color: rgba(217, 83, 79, 0.15) !important;
  color: rgba(255,255,255,0.9) !important;
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(90deg, rgba(217, 83, 79, 0.3) 0%, rgba(217, 83, 79, 0.08) 100%) !important;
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
  background: #F56C6C;
  border-radius: 0 3px 3px 0;
  box-shadow: 0 0 8px rgba(245, 108, 108, 0.5);
}

:deep(.el-sub-menu__title) {
  margin: 3px 10px;
  border-radius: 10px;
  font-weight: 500;
  color: rgba(255,255,255,0.6) !important;
}

:deep(.el-sub-menu__title:hover) {
  background-color: rgba(217, 83, 79, 0.1) !important;
  color: rgba(255,255,255,0.8) !important;
}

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
