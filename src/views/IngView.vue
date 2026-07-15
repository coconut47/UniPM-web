<script lang="tsx" setup>
import { ElButton, ElMessage } from 'element-plus';
import { ref, computed, onMounted } from 'vue'
import { getIngProjectsApi } from '@/api/project';
import { commitPayFundsApi } from '@/api/teacher';
import { getCategoriesApi } from '@/api/funds';
import request from '@/utils/request';

const payForm = ref({
    projectId: 0,
    applicant: '',
    reason: '',
    appliedFunds: 0,
    remainingFunds: 0,
    applicantId: 0,
    categoryId: null,
    invoiceUrl: ''
})

const categories = ref([])
const uploading = ref(false)

const dialogVisible = ref(false)
const payFunds = async (id: number) => {
    dialogVisible.value = true
    payForm.value.projectId = id
    payForm.value.remainingFunds = playTable.value.find(item => item.id === id).remainingFunds
    payForm.value.categoryId = null
    payForm.value.invoiceUrl = ''
    payForm.value.reason = ''
    payForm.value.appliedFunds = 0
    const res = await getCategoriesApi()
    if (res.code === 200) {
        categories.value = res.data
    }
}

const handleInvoiceUpload = async (file) => {
    uploading.value = true
    const formData = new FormData()
    formData.append('file', file.raw)
    try {
        const res = await request.post('/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (res.code === 200) {
            payForm.value.invoiceUrl = res.data
            ElMessage.success('发票上传成功')
        }
    } catch (e) {
        ElMessage.error('上传失败')
    }
    uploading.value = false
}

const submitPayFunds = async () => {
    if (payForm.value.appliedFunds > payForm.value.remainingFunds) {
        ElMessage.error('申报经费不能大于剩余经费')
        return
    }
    if (payForm.value.appliedFunds <= 0) {
        ElMessage.error('申报经费不能小于0')
        return
    }
    if (!payForm.value.categoryId) {
        ElMessage.error('请选择预算科目')
        return
    }
    const res = await commitPayFundsApi(payForm.value);
    if (res.code == 200) {
        dialogVisible.value = false
        getPlayTable()
        ElMessage.success('提交成功')
    }
}

const playTable = ref([
    {
    id: '',
    projectName: '',
    projectType: '',
    remainingFunds: 0,
    funds: 0,
    content: '',
    deadline: ''
    },
])
const getPlayTable = async () => {
    const result = await getIngProjectsApi()
    playTable.value = result.data
    playTable.value.forEach(item => {item.deadline=item.deadline.replace('T',' ')})
}

const columnsTable = [
    { key: 'name', dataKey: 'projectName', title: '项目名称', width: 200 },
    { key: 'type', dataKey: 'projectType', title: '项目类型', width: 150 },
    { key: 'remainingFunds', dataKey: 'remainingFunds', title: '剩余资金', width: 100 },
    { key: 'funds', dataKey: 'funds', title: '总资金', width: 100 },
    {
        key: 'content',
        dataKey: 'content',
        title: '项目内容',
        width: 270,
        cellRenderer: ({ cellData, rowData }) => {
            if (!cellData) return '-';
            if (typeof cellData === 'string') {
                return (
                    <a
                        href={cellData}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            color: '#409eff',
                            textDecoration: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        {getFileName(cellData)}
                    </a>
                );
            }
            if (Array.isArray(cellData)) {
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {cellData.map((file, index) => (
                            <a
                                key={index}
                                href={file.url || file.path}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{
                                    color: '#409eff',
                                    textDecoration: 'none',
                                    cursor: 'pointer',
                                    fontSize: '12px'
                                }}
                            >
                                {file.name || getFileName(file.url || file.path)}
                            </a>
                        ))}
                    </div>
                );
            }
            return cellData;
        }
    },
    { key: 'deadline', dataKey: 'deadline', title: '截止时间', width: 200 },
    { key: 'action', title: '操作',
        cellRenderer: ({rowData}) =>(
            <>
            <ElButton type="warning" size="small" onClick={() => payFunds(rowData.id)} round plain>申报经费</ElButton>
            </>
        ),
        width: 240,
        align: 'center'
    }
]

const getFileName = (url) => {
    if (!url) return '文件';
    const parts = url.split('/');
    return decodeURIComponent(parts[parts.length - 1]);
};

const playTableData = computed(() => {
    return playTable.value.map(item => ({
        id: item.id,
        parentId: null,
        projectName: item.projectName,
        projectType: item.projectType,
        remainingFunds: `¥${item.remainingFunds.toLocaleString()}`,
        funds: `¥${item.funds.toLocaleString()}`,
        content: item.content,
        deadline: item.deadline
    }))
});

const rules = ref({
    funds: [
        { required: true, message: '请输入申报经费', trigger: 'change' },
        { min: 0, message: '申报经费不能小于0', trigger: 'blur' }
    ],
    reason: [
        { required: true, message: '请输入申请理由', trigger: 'blur' }
    ],
    categoryId: [
        { required: true, message: '请选择预算科目', trigger: 'change' }
    ]
})

onMounted(() => {
    getPlayTable()
})
</script>

<template>
    <h1 class="page-title">进行中的项目</h1>

    <div class="table-container">
        <el-card class="play-table" style="width: 98%; height: 680px;">
            <el-auto-resizer>
                <template #default="{ height, width }">
                    <el-table-v2
                        :columns="columnsTable"
                        :data="playTableData"
                        :width="width"
                        :height="height"
                        fixed
                    />
                </template>
            </el-auto-resizer>
        </el-card>
    </div>

    <div class="change-password-dialog">
    <el-dialog title="申报经费"
     v-model="dialogVisible"
      width="500px"
    >
      <el-form :model="payForm" ref="cpFormRef" :rules="rules" label-width="120px">
        <el-form-item label="预算科目" prop="categoryId">
          <el-select v-model="payForm.categoryId" placeholder="请选择预算科目" clearable style="width: 220px;">
            <el-option
              v-for="cat in categories"
              :key="cat.id"
              :label="cat.name"
              :value="cat.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="申报经费" prop="funds">
          <el-input v-model="payForm.appliedFunds" placeholder="请输入申报经费" clearable style="width: 220px;" type="number" />
        </el-form-item>
        <el-form-item label="申报理由" prop="reason">
            <el-input v-model="payForm.reason" placeholder="请输入申报理由" clearable style="width: 220px;" type="text" />
        </el-form-item>
        <el-form-item label="发票附件">
          <el-upload
            :auto-upload="false"
            :limit="1"
            :on-change="handleInvoiceUpload"
            :show-file-list="true"
            accept="image/*,.pdf"
          >
            <el-button type="primary" :loading="uploading" size="small">上传发票</el-button>
            <template #tip>
              <div class="el-upload__tip">支持图片和PDF，大小不超过10MB</div>
            </template>
          </el-upload>
          <div v-if="payForm.invoiceUrl" style="margin-top: 5px;">
            <a :href="payForm.invoiceUrl" target="_blank" style="color: #409eff; font-size: 12px;">查看已上传发票</a>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button type="primary" @click="submitPayFunds">确定</el-button>
        <el-button @click="dialogVisible = false">取消</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.table-container {
    margin-top: 0;
}

.play-table {
    border-radius: 12px;
    overflow: hidden;
}

.form-inline {
    display: flex;
    justify-content: flex-start;
    align-items: center;
}
</style>
