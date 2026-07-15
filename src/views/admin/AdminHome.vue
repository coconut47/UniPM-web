<script setup>
import { onMounted, ref } from 'vue'
import { getWorkApi,getFundsApi,getKindsApi } from '@/api/admin'
const work=ref({
    projectsRecords:0,
    fundsRecords:0,
    projectsOverTime:0
})
const fundsManager=ref({
    totalFunds:0,
    totalRemainingFunds:0
})
const projectManager=ref({
    projects:0,
    projectsOf2:0,
    projectsOf3:0,
    projectsOf4:0,
    projectsOf5:0
})
const initWork=async()=>{
    const res = await getWorkApi()
    if(res.code === 200) {
        work.value = res.data
    }

}
const initFunds=async()=>{
    const res = await getFundsApi()
    if(res.code === 200) {
        fundsManager.value = res.data
    }

}
const initProject=async()=>{
    const res = await getKindsApi()
    if(res.code === 200) {
        projectManager.value = res.data
    }

}
onMounted(()=>{
    initWork()
    initFunds()
    initProject()
})
</script>

<template>
  <div class="dashboard">
    <!-- Welcome banner -->
    <div class="welcome-banner">
      <div class="welcome-left">
        <div class="avatar-circle">
          <el-icon :size="26"><Management /></el-icon>
        </div>
        <div class="welcome-text">
          <h2>管理员工作台</h2>
          <p>项目管理系统 · 概览面板</p>
        </div>
      </div>
      <div class="welcome-right">
        <div class="quick-stats">
          <div class="qs-item">
            <span class="qs-value">{{ work.projectsRecords + work.fundsRecords }}</span>
            <span class="qs-label">待处理</span>
          </div>
          <div class="qs-divider"></div>
          <div class="qs-item">
            <span class="qs-value danger">{{ work.projectsOverTime }}</span>
            <span class="qs-label">已逾期</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Top stat cards -->
    <el-row :gutter="20" class="stat-cards-row">
      <el-col :span="6">
        <div class="stat-card sc-blue">
          <div class="sc-icon">
            <el-icon :size="24"><Bell /></el-icon>
          </div>
          <div class="sc-info">
            <div class="sc-value">{{ work.projectsRecords }}</div>
            <div class="sc-label">待审批项目</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card sc-orange">
          <div class="sc-icon">
            <el-icon :size="24"><Coin /></el-icon>
          </div>
          <div class="sc-info">
            <div class="sc-value">{{ work.fundsRecords }}</div>
            <div class="sc-label">待审批资金</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card sc-red">
          <div class="sc-icon">
            <el-icon :size="24"><WarningFilled /></el-icon>
          </div>
          <div class="sc-info">
            <div class="sc-value">{{ work.projectsOverTime }}</div>
            <div class="sc-label">逾期项目</div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card sc-green">
          <div class="sc-icon">
            <el-icon :size="24"><DataAnalysis /></el-icon>
          </div>
          <div class="sc-info">
            <div class="sc-value">{{ projectManager.projects }}</div>
            <div class="sc-label">项目总数</div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- Second row: funds + project status -->
    <el-row :gutter="20" class="bottom-row">
      <el-col :span="10">
        <el-card class="content-card funds-overview-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">资金概览</span>
            </div>
          </template>
          <div class="funds-overview">
            <div class="fo-main">
              <div class="fo-total">
                <span class="fo-currency">¥</span>
                <span class="fo-amount">{{ fundsManager.totalFunds.toLocaleString() }}</span>
              </div>
              <div class="fo-label">总预算资金</div>
            </div>
            <div class="fo-details">
              <div class="fo-item used">
                <div class="fo-dot"></div>
                <div class="fo-text">
                  <span class="fo-num">¥{{ (fundsManager.totalFunds - fundsManager.totalRemainingFunds).toLocaleString() }}</span>
                  <span class="fo-sub">已使用</span>
                </div>
              </div>
              <div class="fo-item remaining">
                <div class="fo-dot"></div>
                <div class="fo-text">
                  <span class="fo-num">¥{{ fundsManager.totalRemainingFunds.toLocaleString() }}</span>
                  <span class="fo-sub">剩余可用</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="14">
        <el-card class="content-card">
          <template #header>
            <div class="card-header">
              <span class="card-title">项目状态分布</span>
            </div>
          </template>
          <div class="project-status-grid">
            <div class="psg-item">
              <div class="psg-header">
                <span class="psg-dot blue"></span>
                <span class="psg-name">进行中</span>
                <span class="psg-count">{{ projectManager.projectsOf3 }}</span>
              </div>
              <el-progress
                :percentage="projectManager.projects ? Math.round((projectManager.projectsOf3 / projectManager.projects) * 100) : 0"
                :color="'#409EFF'"
                :stroke-width="10"
                :show-text="false"
              />
            </div>
            <div class="psg-item">
              <div class="psg-header">
                <span class="psg-dot green"></span>
                <span class="psg-name">已完成</span>
                <span class="psg-count">{{ projectManager.projectsOf4 }}</span>
              </div>
              <el-progress
                :percentage="projectManager.projects ? Math.round((projectManager.projectsOf4 / projectManager.projects) * 100) : 0"
                :color="'#67C23A'"
                :stroke-width="10"
                :show-text="false"
              />
            </div>
            <div class="psg-item">
              <div class="psg-header">
                <span class="psg-dot red"></span>
                <span class="psg-name">已逾期</span>
                <span class="psg-count">{{ projectManager.projectsOf2 }}</span>
              </div>
              <el-progress
                :percentage="projectManager.projects ? Math.round((projectManager.projectsOf2 / projectManager.projects) * 100) : 0"
                :color="'#F56C6C'"
                :stroke-width="10"
                :show-text="false"
              />
            </div>
            <div class="psg-item">
              <div class="psg-header">
                <span class="psg-dot gray"></span>
                <span class="psg-name">已废弃</span>
                <span class="psg-count">{{ projectManager.projectsOf5 }}</span>
              </div>
              <el-progress
                :percentage="projectManager.projects ? Math.round((projectManager.projectsOf5 / projectManager.projects) * 100) : 0"
                :color="'#909399'"
                :stroke-width="10"
                :show-text="false"
              />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 0;
}

/* Welcome banner */
.welcome-banner {
  background: linear-gradient(135deg, #fff 0%, #fef8f8 100%);
  border-radius: 16px;
  padding: 20px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #EBEEF5;
}

.welcome-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-circle {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #D9534F, #C9302C);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 12px rgba(217, 83, 79, 0.3);
}

.welcome-text h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
}

.welcome-text p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #909399;
}

.quick-stats {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 20px;
  background: #F5F7FA;
  border-radius: 12px;
}

.qs-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.qs-value {
  font-size: 20px;
  font-weight: 700;
  color: #303133;
}

.qs-value.danger {
  color: #F56C6C;
}

.qs-label {
  font-size: 11px;
  color: #909399;
}

.qs-divider {
  width: 1px;
  height: 30px;
  background: #DCDFE6;
}

/* Stat cards */
.stat-cards-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 16px;
  color: #fff;
  transition: all 0.3s;
  cursor: default;
}

.stat-card:hover {
  transform: translateY(-3px);
}

.sc-blue {
  background: linear-gradient(135deg, #409EFF, #2b7ad4);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.sc-green {
  background: linear-gradient(135deg, #67C23A, #4da320);
  box-shadow: 0 6px 20px rgba(103, 194, 58, 0.3);
}

.sc-orange {
  background: linear-gradient(135deg, #E6A23C, #d4921a);
  box-shadow: 0 6px 20px rgba(230, 162, 60, 0.3);
}

.sc-red {
  background: linear-gradient(135deg, #F56C6C, #e04848);
  box-shadow: 0 6px 20px rgba(245, 108, 108, 0.3);
}

.sc-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sc-info {
  flex: 1;
  min-width: 0;
}

.sc-value {
  font-size: 30px;
  font-weight: 800;
  line-height: 1.1;
}

.sc-label {
  font-size: 13px;
  opacity: 0.85;
  margin-top: 2px;
  font-weight: 500;
}

/* Bottom row */
.bottom-row {
  margin-top: 0;
}

.content-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-weight: 700;
  font-size: 16px;
  color: #1a1a2e;
}

/* Funds overview */
.funds-overview {
  padding: 10px 0;
}

.fo-main {
  text-align: center;
  padding: 16px 0;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #F0F9FF 0%, #ECF5FF 100%);
  border-radius: 16px;
}

.fo-currency {
  font-size: 24px;
  font-weight: 600;
  color: #409EFF;
  vertical-align: top;
}

.fo-amount {
  font-size: 40px;
  font-weight: 800;
  color: #1a1a2e;
  letter-spacing: -1px;
}

.fo-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.fo-details {
  display: flex;
  gap: 16px;
}

.fo-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border-radius: 12px;
}

.fo-item.used {
  background: #FDF6EC;
}

.fo-item.remaining {
  background: #F0F9EB;
}

.fo-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.fo-item.used .fo-dot { background: #E6A23C; }
.fo-item.remaining .fo-dot { background: #67C23A; }

.fo-text {
  display: flex;
  flex-direction: column;
}

.fo-num {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
}

.fo-sub {
  font-size: 11px;
  color: #909399;
}

/* Project status grid */
.project-status-grid {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 4px 0;
}

.psg-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.psg-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.psg-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.psg-dot.blue { background: #409EFF; }
.psg-dot.green { background: #67C23A; }
.psg-dot.red { background: #F56C6C; }
.psg-dot.gray { background: #909399; }

.psg-name {
  font-size: 14px;
  color: #606266;
  flex: 1;
  font-weight: 500;
}

.psg-count {
  font-size: 16px;
  font-weight: 700;
  color: #303133;
}
</style>
