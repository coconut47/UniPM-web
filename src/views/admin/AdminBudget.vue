<script setup>
import { onMounted, ref } from 'vue'
import { getBudgetOverviewApi, getCategoriesApi } from '@/api/funds'
import { getAllProjectsApi } from '@/api/admin'
import * as echarts from 'echarts'

const categories = ref([])
const budgetData = ref([])
const loading = ref(false)

const initData = async () => {
    loading.value = true
    const [overviewRes, catRes] = await Promise.all([
        getBudgetOverviewApi(),
        getCategoriesApi()
    ])
    if (overviewRes.code === 200) {
        budgetData.value = overviewRes.data
    }
    if (catRes.code === 200) {
        categories.value = catRes.data
    }
    loading.value = false
    setTimeout(renderChart, 100)
}

const renderChart = () => {
    const chartDom = document.getElementById('budgetChart')
    if (!chartDom) return
    const chart = echarts.init(chartDom)
    const option = {
        title: { text: '经费预算科目总览', left: 'center' },
        tooltip: { trigger: 'item' },
        legend: { orient: 'vertical', left: 'left' },
        series: [{
            name: '预算科目',
            type: 'pie',
            radius: ['40%', '70%'],
            data: budgetData.value.map(item => ({
                name: item.categoryName,
                value: item.budgetAmount
            })),
            emphasis: {
                itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' }
            }
        }]
    }
    chart.setOption(option)
}

const formatMoney = (val) => {
    if (val == null) return '0.00'
    return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

onMounted(() => {
    initData()
})
</script>

<template>
    <div>
        <h1 class="page-title">经费预算管理</h1>
        <div v-loading="loading" style="margin-top: 20px;">
            <div class="chart-wrapper">
                <div id="budgetChart" style="width: 100%; height: 400px;"></div>
            </div>

            <el-table :data="budgetData" border style="width: 100%; margin-top: 20px;">
                <el-table-column prop="categoryName" label="预算科目" align="center" width="180" />
                <el-table-column prop="budgetAmount" label="预算总额（元）" align="center">
                    <template #default="scope">
                        {{ formatMoney(scope.row.budgetAmount) }}
                    </template>
                </el-table-column>
                <el-table-column prop="usedAmount" label="已使用（元）" align="center">
                    <template #default="scope">
                        {{ formatMoney(scope.row.usedAmount) }}
                    </template>
                </el-table-column>
                <el-table-column prop="remainingAmount" label="剩余（元）" align="center">
                    <template #default="scope">
                        <el-tag :type="scope.row.remainingAmount > 0 ? 'success' : 'danger'">
                            {{ formatMoney(scope.row.remainingAmount) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="使用率" align="center">
                    <template #default="scope">
                        <el-progress
                            :percentage="scope.row.budgetAmount > 0 ? Math.round(scope.row.usedAmount / scope.row.budgetAmount * 100) : 0"
                            :stroke-width="16"
                            :text-inside="true"
                        />
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </div>
</template>

<style scoped>
.chart-wrapper {
    background: #fff;
    border-radius: 12px;
    padding: 20px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}
</style>
