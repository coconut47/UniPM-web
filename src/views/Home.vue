<script setup>
import * as echarts from 'echarts';
import { onMounted, ref , onBeforeUnmount } from 'vue'
import { getUserInfoApi,getUserIngProjectsApi } from '@/api/home'
import { watch, nextTick } from 'vue'
const user = ref({
    name: '',
    age: 0,
    gender:'',
    college: '',
    passedProjects: 0,
    ingProjects: 0,
    phone: '',
    finishedProjects: 0,
})
const initUserInfo =async() => {
    const res = await getUserInfoApi()
    if(res.code === 200) {
        user.value = res.data
    }
}
const ingProjectsList = ref([])

const initIngProjectsList = async() => {
    const res = await getUserIngProjectsApi()
    if(res.code === 200) {
        ingProjectsList.value = res.data
        ingProjectsList.value.forEach(project => {project.deadline = project.deadline.replace('T',' ')})
        QueryTimeList()
    }
}
const timeList = ref([])
const myChart =ref()
// 监听 timeList 变化
watch(() => timeList.value.length, (newLength) => {
    if (newLength > 0) {
        // 确保 DOM 已经更新
        nextTick(() => {
            if (!myChart.value) {
                initChart()
            } else {
                uploadChart()
            }
        })
    }
}, { immediate: true })


const initChart = () =>{
    const chartDom = document.getElementById('myChart');
    if(!chartDom) return
    myChart.value = echarts.init(chartDom);
    const option = {
        title: {
            text: '项目进度',
            left: 'center',
            textStyle: {
              fontSize: 18,
              fontWeight: 'bold'
            }
        },
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c}天'
        },
        legend: {
            top: '7%',
            left: 'center',
        },
        series: [
            {
                name: '剩余时间',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                  },
                  label: {
                    show: true,
                    formatter: '{b}: {d}%'
                  },
                  emphasis: {
                    label: {
                      show: true,
                      fontSize: 16,
                      fontWeight: 'bold'
                    }
                  },
                  labelLine: {
                    show: true
                  },
                  data: timeList.value
            }
        ]

    }
    myChart.value.setOption(option);
}
const uploadChart = () => {
    if (myChart.value) {
        const option = {
            series: [
                {
                    data: timeList.value
                }
            ]
        }
        myChart.value.setOption(option);
    }
}
const QueryTimeList = () => {
    for (let i = 0; i < ingProjectsList.value.length; i++) {
        // 转换为天数
        const daysLeft = Math.ceil((new Date(ingProjectsList.value[i].deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        timeList.value.push({value: daysLeft, name: ingProjectsList.value[i].projectName})
    }
    if(myChart.value)
        uploadChart()
    else
        initChart()
}
// 处理窗口大小变化
const handleResize = () => {
  if (myChart.value) {
    myChart.value.resize();
  }
};


onMounted(() => {
    // 监听窗口大小变化，使图表自适应
    window.addEventListener('resize', handleResize);
    // 获取用户信息
    initUserInfo()
    initIngProjectsList()

})
onBeforeUnmount(() => {
  if (myChart.value) {
    myChart.value.dispose();
  }
  // 移除窗口大小变化的监听
  window.removeEventListener('resize', handleResize);
});



</script>

<template>
    <div class="dashboard">
        <!-- Welcome banner -->
        <div class="welcome-banner">
            <div class="welcome-left">
                <div class="avatar-circle">
                    <el-icon :size="28"><UserFilled /></el-icon>
                </div>
                <div class="welcome-text">
                    <h2>欢迎回来，{{ user.name || '用户' }}</h2>
                    <p>{{ user.college }} · {{ user.gender === 'M' ? '男' : user.gender === 'F' ? '女' : '未知' }} · {{ user.age }}岁</p>
                </div>
            </div>
            <div class="welcome-right">
                <div class="quick-info">
                    <el-icon :size="16"><Phone /></el-icon>
                    <span>{{ user.phone }}</span>
                </div>
            </div>
        </div>

        <!-- Stat cards row -->
        <el-row :gutter="20" class="stat-cards-row">
            <el-col :span="6">
                <div class="stat-card sc-blue">
                    <div class="sc-icon">
                        <el-icon :size="24"><TrendCharts /></el-icon>
                    </div>
                    <div class="sc-info">
                        <div class="sc-value">{{ user.ingProjects }}</div>
                        <div class="sc-label">进行中的项目</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="stat-card sc-green">
                    <div class="sc-icon">
                        <el-icon :size="24"><CircleCheckFilled /></el-icon>
                    </div>
                    <div class="sc-info">
                        <div class="sc-value">{{ user.finishedProjects }}</div>
                        <div class="sc-label">已完成的项目</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="stat-card sc-orange">
                    <div class="sc-icon">
                        <el-icon :size="24"><Medal /></el-icon>
                    </div>
                    <div class="sc-info">
                        <div class="sc-value">{{ user.passedProjects }}</div>
                        <div class="sc-label">已通过的项目</div>
                    </div>
                </div>
            </el-col>
            <el-col :span="6">
                <div class="stat-card sc-purple">
                    <div class="sc-icon">
                        <el-icon :size="24"><Coin /></el-icon>
                    </div>
                    <div class="sc-info">
                        <div class="sc-value">{{ ingProjectsList.length }}</div>
                        <div class="sc-label">当前活跃</div>
                    </div>
                </div>
            </el-col>
        </el-row>

        <!-- Main content row -->
        <el-row :gutter="20">
            <el-col :span="14">
                <el-card class="content-card project-list-card">
                    <template #header>
                        <div class="card-header">
                            <span class="card-title">进行中的项目</span>
                            <el-tag size="small" type="info" round>{{ ingProjectsList.length }}个</el-tag>
                        </div>
                    </template>
                    <div v-if="ingProjectsList.length > 0" class="project-list">
                        <div
                            v-for="(project, idx) in ingProjectsList"
                            :key="project.id"
                            class="project-card-item"
                        >
                            <div class="pci-header">
                                <div class="pci-index">{{ idx + 1 }}</div>
                                <div class="pci-info">
                                    <h4>{{ project.projectName }}</h4>
                                    <div class="pci-meta">
                                        <span class="pci-tag funds">
                                            <el-icon :size="12"><Coin /></el-icon>
                                            {{ project.remainingFunds }} RMB
                                        </span>
                                        <span class="pci-tag deadline">
                                            <el-icon :size="12"><Clock /></el-icon>
                                            {{ project.deadline }}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div class="pci-progress">
                                <el-progress
                                    :percentage="Math.max(0, Math.round((Date.now()-new Date(project.startTime).getTime())/(new Date(project.deadline).getTime()-new Date(project.startTime).getTime())* 100) )"
                                    :stroke-width="6"
                                    :show-text="false"
                                    :color="project.funds > 50000 ? '#67C23A' : project.funds > 10000 ? '#E6A23C' : '#F56C6C'"
                                />
                                <span class="pci-percent">{{ Math.max(0, Math.round((Date.now()-new Date(project.startTime).getTime())/(new Date(project.deadline).getTime()-new Date(project.startTime).getTime())* 100) ) }}%</span>
                            </div>
                        </div>
                    </div>
                    <div v-else class="no-data">
                        <el-empty description="暂无进行中的项目" :image-size="80" />
                    </div>
                </el-card>
            </el-col>

            <el-col :span="10">
                <el-card class="content-card chart-card-wrapper">
                    <template #header>
                        <div class="card-header">
                            <span class="card-title">项目进度概览</span>
                        </div>
                    </template>
                    <div id="myChart" class="chart-container" v-if="timeList.length>0"></div>
                    <div v-else class="no-data">
                        <el-empty description="暂无数据" :image-size="80" />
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
  background: linear-gradient(135deg, #fff 0%, #f8fbff 100%);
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
  background: linear-gradient(135deg, #409EFF, #337ECC);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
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

.quick-info {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #F5F7FA;
  border-radius: 20px;
  font-size: 13px;
  color: #606266;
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

.sc-purple {
  background: linear-gradient(135deg, #a855f7, #7c3aed);
  box-shadow: 0 6px 20px rgba(168, 85, 247, 0.3);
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

/* Content cards */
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

/* Project list */
.project-list-card {
  max-height: 580px;
  overflow: hidden;
}

.project-list {
  max-height: 480px;
  overflow-y: auto;
}

.project-card-item {
  padding: 14px 0;
  border-bottom: 1px solid #F2F6FC;
}

.project-card-item:last-child {
  border-bottom: none;
}

.pci-header {
  display: flex;
  gap: 12px;
  margin-bottom: 10px;
}

.pci-index {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #409EFF, #337ECC);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}

.pci-info h4 {
  margin: 0 0 6px;
  font-size: 15px;
  color: #303133;
  font-weight: 600;
}

.pci-meta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.pci-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 2px 10px;
  border-radius: 10px;
  font-weight: 500;
}

.pci-tag.funds {
  background: #ECF5FF;
  color: #409EFF;
}

.pci-tag.deadline {
  background: #FDF6EC;
  color: #E6A23C;
}

.pci-progress {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pci-progress :deep(.el-progress) {
  flex: 1;
}

.pci-percent {
  font-size: 12px;
  font-weight: 600;
  color: #909399;
  width: 36px;
  text-align: right;
}

/* Chart */
.chart-card-wrapper {
  height: 100%;
}

.chart-container {
  height: 480px;
}

.no-data {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}
</style>
