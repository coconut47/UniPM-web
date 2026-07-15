<script setup>
import { onMounted, ref } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { getFundsApprovalApi } from '@/api/admin'
import { approvalFundsApi, NotApprovalFundsApi } from '@/api/admin'
import { getCategoriesApi } from '@/api/funds'

const tableData = ref([])
const currentPage = ref(1)
const pageSize = ref(5)
const total = ref(0)
const categoryMap = ref({})

const initPlayTable = async () => {
    const [fundsRes, catRes] = await Promise.all([
        getFundsApprovalApi({ page: currentPage.value, size: pageSize.value }),
        getCategoriesApi()
    ])
    if (fundsRes.code === 200) {
        tableData.value = fundsRes.data.records
        total.value = fundsRes.data.total
        tableData.value.forEach(item => {
            item.appliedTime = item.appliedTime.replace('T', ' ')
        })
    }
    if (catRes.code === 200) {
        catRes.data.forEach(cat => {
            categoryMap.value[cat.id] = cat.name
        })
    }
}

const comment = ref('')
const ApprovalFunds = async (row) => {
    ElMessageBox.prompt('通过理由', '', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入通过理由',
        inputValue: comment.value,
        inputValidator: (value) => {
            if (!value) return '请输入通过理由'
        },
        inputPattern: /^.{1,100}$/,
        inputErrorMessage: '内容不能为空且不能超过100个字符',
    }).then(async ({ value }) => {
        comment.value = value
        const res = await approvalFundsApi(row.appliedFunds, row.id, comment.value)
        if (res.code === 200) {
            ElMessage({ message: '已通过', type: 'success' })
            initPlayTable()
            comment.value = ''
        } else if (res.code === 400) {
            ElMessage({ message: res.msg, type: 'warning' })
            initPlayTable()
            comment.value = ''
        }
    }).catch(() => {})
}

const notApprovalFunds = async (id) => {
    ElMessageBox.prompt('拒绝理由', '', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputType: 'textarea',
        inputPlaceholder: '请输入拒绝理由',
        inputValue: comment.value,
        inputValidator: (value) => {
            if (!value) return '请输入拒绝理由'
        },
        inputPattern: /^.{1,100}$/,
        inputErrorMessage: '内容不能为空且不能超过100个字符',
    }).then(async ({ value }) => {
        comment.value = value
        const res = await NotApprovalFundsApi(id, comment.value)
        if (res.code === 200) {
            ElMessage({ message: '已拒绝', type: 'info' })
            initPlayTable()
            comment.value = ''
        }
    }).catch(() => {})
}

const handlePageChange = (page) => {
    currentPage.value = page
    initPlayTable()
}

const handleSizeChange = (size) => {
    pageSize.value = size
    currentPage.value = 1
    initPlayTable()
}

onMounted(() => {
    initPlayTable()
})
</script>

<template>
<h1 class="page-title">审批经费</h1>
    <div class="table-card">
        <el-table :data="tableData" border style="width: 100%">
            <el-table-column prop="id" label="申请ID" v-if="false"/>
            <el-table-column prop="projectId" label="项目ID" width="100" align="center"/>
            <el-table-column prop="appliedTime" label="申请时间" width="160" align="center"/>
            <el-table-column label="预算科目" width="120" align="center">
                <template #default="scope">
                    <el-tag size="small" type="info">{{ categoryMap[scope.row.categoryId] || '未分类' }}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="reason" label="申请理由" width="150" align="center"/>
            <el-table-column prop="appliedFunds" label="申请金额" width="120" align="center"/>
            <el-table-column prop="remainingFunds" label="项目余额" width="120" align="center"/>
            <el-table-column prop="applicant" label="项目负责人" width="120" align="center"/>
            <el-table-column label="发票" width="100" align="center">
                <template #default="scope">
                    <a v-if="scope.row.invoiceUrl" :href="scope.row.invoiceUrl" target="_blank" style="color: #409eff;">查看发票</a>
                    <span v-else style="color: #999;">无</span>
                </template>
            </el-table-column>
            <el-table-column prop="op" label="操作" align="center" width="180">
                <template #default="scope">
                    <el-button type="success" size="small" @click="ApprovalFunds(scope.row)">通过</el-button>
                    <el-button type="danger" size="small" @click="notApprovalFunds(scope.row.id)">拒绝</el-button>
                </template>
            </el-table-column>
        </el-table>

        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
          style="margin-top: 20px; justify-content: center;"
        />
    </div>
</template>

<style scoped>
</style>
