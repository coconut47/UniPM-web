<script setup>
import { ref } from 'vue'
import { getProjectBudgetApi, saveProjectBudgetApi } from '@/api/funds'
import { ElMessage } from 'element-plus'

const visible = ref(false)
const projectId = ref(null)
const budgetItems = ref([])
const saving = ref(false)

const open = async (pid) => {
    projectId.value = pid
    visible.value = true
    const res = await getProjectBudgetApi(pid)
    if (res.code === 200) {
        budgetItems.value = res.data
    }
}

const save = async () => {
    saving.value = true
    const payload = budgetItems.value.map(item => ({
        categoryId: item.categoryId,
        budgetAmount: item.budgetAmount
    }))
    const res = await saveProjectBudgetApi(projectId.value, payload)
    saving.value = false
    if (res.code === 200) {
        ElMessage.success('预算保存成功')
        visible.value = false
    } else {
        ElMessage.error(res.msg || '保存失败')
    }
}

const formatMoney = (val) => {
    if (val == null) return '0.00'
    return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

defineExpose({ open })
</script>

<template>
    <el-dialog v-model="visible" title="项目预算分配" width="700px" :close-on-click-modal="false" class="budget-dialog">
        <div class="dialog-tip">
            <el-alert type="info" :closable="false" show-icon title="请为每个预算科目设置预算金额，点击保存后生效" />
        </div>
        <el-table :data="budgetItems" border style="margin-top: 12px;">
            <el-table-column prop="categoryName" label="预算科目" width="180" align="center" />
            <el-table-column label="预算金额（元）" align="center">
                <template #default="scope">
                    <el-input-number
                        v-model="scope.row.budgetAmount"
                        :min="0"
                        :precision="2"
                        :step="1000"
                        controls-position="right"
                        style="width: 180px;"
                    />
                </template>
            </el-table-column>
            <el-table-column label="已使用（元）" align="center">
                <template #default="scope">
                    {{ formatMoney(scope.row.usedAmount) }}
                </template>
            </el-table-column>
            <el-table-column label="剩余（元）" align="center">
                <template #default="scope">
                    <el-tag :type="scope.row.budgetAmount - scope.row.usedAmount > 0 ? 'success' : 'danger'" size="small">
                        {{ formatMoney(scope.row.budgetAmount - scope.row.usedAmount) }}
                    </el-tag>
                </template>
            </el-table-column>
        </el-table>

        <template #footer>
            <el-button @click="visible = false">取消</el-button>
            <el-button type="primary" @click="save" :loading="saving">保存预算</el-button>
        </template>
    </el-dialog>
</template>

<style scoped>
.dialog-tip {
    margin-bottom: 4px;
}
</style>
