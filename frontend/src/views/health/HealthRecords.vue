<template>
  <div>
    <h2 class="page-title">健康记录</h2>
    
    <el-card class="card-container">
      <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          @change="handleFilter"
        />
        <el-button type="primary" @click="dialogVisible = true">
          <el-icon><Plus /></el-icon>
          新增记录
        </el-button>
      </div>
      
      <el-table :data="recordList" v-loading="loading">
        <el-table-column prop="recordDate" label="记录日期" width="180">
          <template #default="{ row }">
            {{ formatDate(row.recordDate) }}
          </template>
        </el-table-column>
        <el-table-column label="血压" width="150">
          <template #default="{ row }">
            <span v-if="row.bloodPressure">
              {{ row.bloodPressure.systolic }}/{{ row.bloodPressure.diastolic }}
              <span style="color: #909399; font-size: 12px">mmHg</span>
            </span>
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="心率" width="120">
          <template #default="{ row }">
            <span v-if="row.heartRate">
              {{ row.heartRate }}
              <span style="color: #909399; font-size: 12px">次/分</span>
            </span>
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="体重" width="100">
          <template #default="{ row }">
            <span v-if="row.weight">
              {{ row.weight }}
              <span style="color: #909399; font-size: 12px">kg</span>
            </span>
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column label="体温" width="100">
          <template #default="{ row }">
            <span v-if="row.temperature">
              {{ row.temperature }}
              <span style="color: #909399; font-size: 12px">°C</span>
            </span>
            <span v-else style="color: #c0c4cc">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="primary" text size="small" @click="handleView(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.limit"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        style="margin-top: 20px; text-align: right"
      />
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑健康记录' : '新增健康记录'"
      width="600px"
    >
      <el-form
        ref="recordFormRef"
        :model="recordForm"
        :rules="recordRules"
        label-width="100px"
      >
        <el-form-item label="记录日期" prop="recordDate">
          <el-date-picker
            v-model="recordForm.recordDate"
            type="date"
            placeholder="选择记录日期"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        
        <el-divider content-position="left">生命体征</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="收缩压">
              <el-input-number
                v-model="recordForm.bloodPressure.systolic"
                :min="50"
                :max="200"
                controls-position="right"
                placeholder="mmHg"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="舒张压">
              <el-input-number
                v-model="recordForm.bloodPressure.diastolic"
                :min="30"
                :max="150"
                controls-position="right"
                placeholder="mmHg"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="脉搏">
              <el-input-number
                v-model="recordForm.bloodPressure.pulse"
                :min="40"
                :max="180"
                controls-position="right"
                placeholder="次/分"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="心率">
              <el-input-number
                v-model="recordForm.heartRate"
                :min="40"
                :max="180"
                controls-position="right"
                placeholder="次/分"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="体温">
              <el-input-number
                v-model="recordForm.temperature"
                :min="35"
                :max="42"
                :step="0.1"
                controls-position="right"
                placeholder="°C"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="体重">
              <el-input-number
                v-model="recordForm.weight"
                :min="30"
                :max="200"
                :step="0.1"
                controls-position="right"
                placeholder="kg"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-divider content-position="left">血糖</el-divider>
        
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="空腹血糖">
              <el-input-number
                v-model="recordForm.bloodSugar.fasting"
                :min="2"
                :max="30"
                :step="0.1"
                controls-position="right"
                placeholder="mmol/L"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="餐后血糖">
              <el-input-number
                v-model="recordForm.bloodSugar.postprandial"
                :min="2"
                :max="30"
                :step="0.1"
                controls-position="right"
                placeholder="mmol/L"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="随机血糖">
              <el-input-number
                v-model="recordForm.bloodSugar.random"
                :min="2"
                :max="30"
                :step="0.1"
                controls-position="right"
                placeholder="mmol/L"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="备注">
          <el-input
            v-model="recordForm.notes"
            type="textarea"
            :rows="2"
            placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <el-dialog
      v-model="detailVisible"
      title="健康记录详情"
      width="600px"
    >
      <el-descriptions :column="2" border>
        <el-descriptions-item label="记录日期">
          {{ formatDate(currentRecord.recordDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="血压">
          <span v-if="currentRecord.bloodPressure">
            {{ currentRecord.bloodPressure.systolic }}/{{ currentRecord.bloodPressure.diastolic }} mmHg
          </span>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="心率">
          {{ currentRecord.heartRate ? currentRecord.heartRate + ' 次/分' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="体重">
          {{ currentRecord.weight ? currentRecord.weight + ' kg' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="体温">
          {{ currentRecord.temperature ? currentRecord.temperature + ' °C' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="空腹血糖">
          {{ currentRecord.bloodSugar?.fasting ? currentRecord.bloodSugar.fasting + ' mmol/L' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="餐后血糖">
          {{ currentRecord.bloodSugar?.postprandial ? currentRecord.bloodSugar.postprandial + ' mmol/L' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="随机血糖">
          {{ currentRecord.bloodSugar?.random ? currentRecord.bloodSugar.random + ' mmol/L' : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ currentRecord.notes || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import healthApi from '@/api/health'
import dayjs from 'dayjs'

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const detailVisible = ref(false)
const isEdit = ref(false)
const recordList = ref([])
const total = ref(0)
const dateRange = ref([])
const currentRecord = ref({})
const recordFormRef = ref(null)

const queryParams = reactive({
  page: 1,
  limit: 10,
  startDate: '',
  endDate: ''
})

const recordForm = reactive({
  _id: '',
  recordDate: dayjs().format('YYYY-MM-DD'),
  bloodPressure: {
    systolic: null,
    diastolic: null,
    pulse: null
  },
  bloodSugar: {
    fasting: null,
    postprandial: null,
    random: null
  },
  heartRate: null,
  weight: null,
  temperature: null,
  notes: ''
})

const recordRules = {
  recordDate: [
    { required: true, message: '请选择记录日期', trigger: 'change' }
  ]
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const resetForm = () => {
  recordForm._id = ''
  recordForm.recordDate = dayjs().format('YYYY-MM-DD')
  recordForm.bloodPressure = {
    systolic: null,
    diastolic: null,
    pulse: null
  }
  recordForm.bloodSugar = {
    fasting: null,
    postprandial: null,
    random: null
  }
  recordForm.heartRate = null
  recordForm.weight = null
  recordForm.temperature = null
  recordForm.notes = ''
  isEdit.value = false
}

const loadRecords = async () => {
  loading.value = true
  try {
    const response = await healthApi.getRecords(queryParams)
    if (response.success) {
      recordList.value = response.data.records
      total.value = response.data.pagination.total
    }
  } catch (error) {
    console.error('加载健康记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleFilter = (val) => {
  if (val && val.length === 2) {
    queryParams.startDate = val[0]
    queryParams.endDate = val[1]
  } else {
    queryParams.startDate = ''
    queryParams.endDate = ''
  }
  queryParams.page = 1
  loadRecords()
}

const handleSizeChange = () => {
  queryParams.page = 1
  loadRecords()
}

const handleCurrentChange = () => {
  loadRecords()
}

const handleEdit = (row) => {
  isEdit.value = true
  recordForm._id = row._id
  recordForm.recordDate = dayjs(row.recordDate).format('YYYY-MM-DD')
  recordForm.bloodPressure = row.bloodPressure ? {
    systolic: row.bloodPressure.systolic,
    diastolic: row.bloodPressure.diastolic,
    pulse: row.bloodPressure.pulse
  } : { systolic: null, diastolic: null, pulse: null }
  recordForm.bloodSugar = row.bloodSugar ? {
    fasting: row.bloodSugar.fasting,
    postprandial: row.bloodSugar.postprandial,
    random: row.bloodSugar.random
  } : { fasting: null, postprandial: null, random: null }
  recordForm.heartRate = row.heartRate
  recordForm.weight = row.weight
  recordForm.temperature = row.temperature
  recordForm.notes = row.notes
  dialogVisible.value = true
}

const handleView = (row) => {
  currentRecord.value = row
  detailVisible.value = true
}

const handleSubmit = async () => {
  if (!recordFormRef.value) return
  
  await recordFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        let response
        if (isEdit.value) {
          response = await healthApi.updateRecord(recordForm._id, recordForm)
        } else {
          response = await healthApi.createRecord(recordForm)
        }
        
        if (response.success) {
          ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
          dialogVisible.value = false
          resetForm()
          loadRecords()
        } else {
          ElMessage.error(response.message || '操作失败')
        }
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  loadRecords()
})
</script>
