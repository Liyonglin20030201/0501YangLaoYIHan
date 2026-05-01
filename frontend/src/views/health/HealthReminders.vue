<template>
  <div>
    <h2 class="page-title">健康提醒</h2>
    
    <el-card class="card-container">
      <div style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center">
        <el-radio-group v-model="filterType" @change="loadReminders">
          <el-radio value="">全部</el-radio>
          <el-radio value="medication">用药提醒</el-radio>
          <el-radio value="checkup">体检提醒</el-radio>
          <el-radio value="exercise">运动提醒</el-radio>
          <el-radio value="other">其他提醒</el-radio>
        </el-radio-group>
        <el-button type="primary" @click="dialogVisible = true">
          <el-icon><Plus /></el-icon>
          新增提醒
        </el-button>
      </div>
      
      <div v-if="reminderList.length > 0">
        <div
          v-for="reminder in reminderList"
          :key="reminder._id"
          :class="['reminder-item', { 'is-completed': reminder.isCompleted }]"
        >
          <div style="display: flex; justify-content: space-between; align-items: center">
            <div>
              <div style="display: flex; align-items: center; margin-bottom: 8px">
                <el-tag :type="getReminderType(reminder.type)" style="margin-right: 15px">
                  {{ getReminderLabel(reminder.type) }}
                </el-tag>
                <h4 style="margin: 0; font-size: 16px; text-decoration: reminder.isCompleted ? 'line-through' : 'none'">
                  {{ reminder.title }}
                </h4>
              </div>
              <p style="color: #606266; margin: 0 0 8px 0">{{ reminder.description }}</p>
              <p style="color: #909399; font-size: 12px; margin: 0">
                <el-icon style="margin-right: 5px"><Clock /></el-icon>
                提醒时间: {{ formatDateTime(reminder.reminderTime) }}
              </p>
            </div>
            <div style="display: flex; align-items: center; gap: 10px">
              <el-switch
                v-model="reminder.isCompleted"
                active-text="已完成"
                inactive-text="待完成"
                @change="handleComplete(reminder)"
              />
              <el-button type="danger" text @click="handleDelete(reminder)">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>
      
      <el-empty v-else description="暂无健康提醒" />
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      title="新增健康提醒"
      width="500px"
    >
      <el-form
        ref="reminderFormRef"
        :model="reminderForm"
        :rules="reminderRules"
        label-width="100px"
      >
        <el-form-item label="提醒类型" prop="type">
          <el-select v-model="reminderForm.type" placeholder="选择提醒类型" style="width: 100%">
            <el-option label="用药提醒" value="medication" />
            <el-option label="体检提醒" value="checkup" />
            <el-option label="运动提醒" value="exercise" />
            <el-option label="其他提醒" value="other" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="提醒标题" prop="title">
          <el-input
            v-model="reminderForm.title"
            placeholder="请输入提醒标题"
          />
        </el-form-item>
        
        <el-form-item label="提醒内容" prop="description">
          <el-input
            v-model="reminderForm.description"
            type="textarea"
            :rows="2"
            placeholder="请输入提醒内容"
          />
        </el-form-item>
        
        <el-form-item label="提醒时间" prop="reminderTime">
          <el-date-picker
            v-model="reminderForm.reminderTime"
            type="datetime"
            placeholder="选择提醒时间"
            style="width: 100%"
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import healthApi from '@/api/health'
import dayjs from 'dayjs'

const reminderList = ref([])
const filterType = ref('')
const dialogVisible = ref(false)
const submitting = ref(false)
const reminderFormRef = ref(null)

const reminderForm = reactive({
  type: 'medication',
  title: '',
  description: '',
  reminderTime: ''
})

const reminderRules = {
  type: [
    { required: true, message: '请选择提醒类型', trigger: 'change' }
  ],
  title: [
    { required: true, message: '请输入提醒标题', trigger: 'blur' }
  ],
  reminderTime: [
    { required: true, message: '请选择提醒时间', trigger: 'change' }
  ]
}

const reminderTypeMap = {
  medication: { label: '用药提醒', type: 'danger' },
  checkup: { label: '体检提醒', type: 'warning' },
  exercise: { label: '运动提醒', type: 'success' },
  other: { label: '其他提醒', type: 'info' }
}

const getReminderLabel = (type) => {
  return reminderTypeMap[type]?.label || '其他提醒'
}

const getReminderType = (type) => {
  return reminderTypeMap[type]?.type || 'info'
}

const formatDateTime = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const loadReminders = async () => {
  try {
    const params = {}
    if (filterType.value) {
      params.type = filterType.value
    }
    const response = await healthApi.getReminders(params)
    if (response.success) {
      reminderList.value = response.data
    }
  } catch (error) {
    console.error('加载提醒列表失败:', error)
  }
}

const handleComplete = async (reminder) => {
  try {
    const response = await healthApi.updateReminder(
      reminder.recordId,
      reminder._id,
      { isCompleted: reminder.isCompleted }
    )
    if (response.success) {
      ElMessage.success(reminder.isCompleted ? '已标记完成' : '已取消完成标记')
    }
  } catch (error) {
    console.error('更新提醒失败:', error)
  }
}

const handleDelete = (reminder) => {
  ElMessageBox.confirm('确定要删除这个提醒吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await healthApi.updateReminder(
        reminder.recordId,
        reminder._id,
        { isCompleted: true }
      )
      if (response.success) {
        ElMessage.success('已删除')
        loadReminders()
      }
    } catch (error) {
      console.error('删除提醒失败:', error)
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  if (!reminderFormRef.value) return
  
  await reminderFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const response = await healthApi.createReminder({
          ...reminderForm,
          reminderTime: dayjs(reminderForm.reminderTime).format()
        })
        if (response.success) {
          ElMessage.success('创建成功')
          dialogVisible.value = false
          reminderForm.type = 'medication'
          reminderForm.title = ''
          reminderForm.description = ''
          reminderForm.reminderTime = ''
          loadReminders()
        } else {
          ElMessage.error(response.message || '创建失败')
        }
      } catch (error) {
        console.error('创建提醒失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  loadReminders()
})
</script>

<style scoped>
.is-completed {
  opacity: 0.6;
}
</style>
