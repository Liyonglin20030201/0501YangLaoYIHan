<template>
  <div>
    <h2 class="page-title">健康概览</h2>
    
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stats-card">
          <el-icon :size="40" style="color: #409eff; margin-bottom: 10px">
            <Heart />
          </el-icon>
          <div class="stats-value">{{ statistics.bloodPressure.avgSystolic || '--' }}/{{ statistics.bloodPressure.avgDiastolic || '--' }}</div>
          <div class="stats-label">平均血压 (mmHg)</div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stats-card">
          <el-icon :size="40" style="color: #67c23a; margin-bottom: 10px">
            <Cpu />
          </el-icon>
          <div class="stats-value">{{ statistics.heartRate.avg || '--' }}</div>
          <div class="stats-label">平均心率 (次/分)</div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stats-card">
          <el-icon :size="40" style="color: #e6a23c; margin-bottom: 10px">
            <ScaleToOriginal />
          </el-icon>
          <div class="stats-value">{{ statistics.weight.avg || '--' }}</div>
          <div class="stats-label">平均体重 (kg)</div>
        </div>
      </el-col>
      
      <el-col :span="6">
        <div class="stats-card">
          <el-icon :size="40" style="color: #f56c6c; margin-bottom: 10px">
            <AlarmClock />
          </el-icon>
          <div class="stats-value">{{ pendingReminders }}</div>
          <div class="stats-label">待处理提醒</div>
        </div>
      </el-col>
    </el-row>
    
    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span style="font-weight: 600">今日健康记录</span>
          <el-button type="primary" text @click="goToRecords">
            查看全部
          </el-button>
        </div>
      </template>
      
      <div v-if="todayRecord" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px">
        <div class="health-indicator" v-if="todayRecord.bloodPressure">
          <div>
            <div class="label">血压</div>
            <div class="value">
              {{ todayRecord.bloodPressure.systolic }}/{{ todayRecord.bloodPressure.diastolic }}
              <span style="font-size: 14px; color: #909399">mmHg</span>
            </div>
          </div>
          <el-icon :size="30" style="color: #409eff"><Heart /></el-icon>
        </div>
        
        <div class="health-indicator" v-if="todayRecord.heartRate">
          <div>
            <div class="label">心率</div>
            <div class="value">
              {{ todayRecord.heartRate }}
              <span style="font-size: 14px; color: #909399">次/分</span>
            </div>
          </div>
          <el-icon :size="30" style="color: #67c23a"><Cpu /></el-icon>
        </div>
        
        <div class="health-indicator" v-if="todayRecord.weight">
          <div>
            <div class="label">体重</div>
            <div class="value">
              {{ todayRecord.weight }}
              <span style="font-size: 14px; color: #909399">kg</span>
            </div>
          </div>
          <el-icon :size="30" style="color: #e6a23c"><ScaleToOriginal /></el-icon>
        </div>
        
        <div class="health-indicator" v-if="todayRecord.bloodSugar">
          <div>
            <div class="label">血糖</div>
            <div class="value">
              {{ todayRecord.bloodSugar.fasting || todayRecord.bloodSugar.postprandial || todayRecord.bloodSugar.random }}
              <span style="font-size: 14px; color: #909399">mmol/L</span>
            </div>
          </div>
          <el-icon :size="30" style="color: #f56c6c"><Watermelon /></el-icon>
        </div>
        
        <div class="health-indicator" v-if="todayRecord.temperature">
          <div>
            <div class="label">体温</div>
            <div class="value">
              {{ todayRecord.temperature }}
              <span style="font-size: 14px; color: #909399">°C</span>
            </div>
          </div>
          <el-icon :size="30" style="color: #909399"><Sunny /></el-icon>
        </div>
      </div>
      
      <el-empty v-else description="今日暂无健康记录">
        <el-button type="primary" @click="goToAddRecord">
          立即记录
        </el-button>
      </el-empty>
    </el-card>
    
    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span style="font-weight: 600">健康提醒</span>
          <el-button type="primary" text @click="goToReminders">
            查看全部
          </el-button>
        </div>
      </template>
      
      <div v-if="recentReminders.length > 0">
        <div
          v-for="reminder in recentReminders"
          :key="reminder._id"
          class="reminder-item"
          style="display: flex; justify-content: space-between; align-items: center"
        >
          <div>
            <div style="font-weight: 600; margin-bottom: 5px">
              <el-tag :type="getReminderType(reminder.type)" size="small" style="margin-right: 10px">
                {{ getReminderLabel(reminder.type) }}
              </el-tag>
              {{ reminder.title }}
            </div>
            <div style="color: #909399; font-size: 12px">
              提醒时间: {{ formatDateTime(reminder.reminderTime) }}
            </div>
          </div>
          <el-switch
            v-model="reminder.isCompleted"
            active-text="已完成"
            inactive-text="待完成"
            @change="handleComplete(reminder)"
          />
        </div>
      </div>
      
      <el-empty v-else description="暂无健康提醒" />
    </el-card>
    
    <div style="margin-top: 20px; text-align: center">
      <el-button type="primary" size="large" @click="goToAddRecord">
        <el-icon><Plus /></el-icon>
        记录健康数据
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import healthApi from '@/api/health'
import dayjs from 'dayjs'

const router = useRouter()

const todayRecord = ref(null)
const statistics = ref({
  bloodPressure: {},
  heartRate: {},
  weight: {}
})
const recentReminders = ref([])
const pendingReminders = ref(0)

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

const loadData = async () => {
  try {
    const [todayRes, statsRes, remindersRes] = await Promise.all([
      healthApi.getTodayRecord(),
      healthApi.getStatistics({ days: 30 }),
      healthApi.getReminders({ isCompleted: false, limit: 5 })
    ])
    
    if (todayRes.success && todayRes.data) {
      todayRecord.value = todayRes.data
    }
    
    if (statsRes.success) {
      statistics.value = statsRes.data
    }
    
    if (remindersRes.success) {
      recentReminders.value = remindersRes.data
      pendingReminders.value = remindersRes.data.length
    }
  } catch (error) {
    console.error('加载健康数据失败:', error)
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
      loadData()
    }
  } catch (error) {
    console.error('更新提醒失败:', error)
  }
}

const goToRecords = () => {
  router.push('/health/records')
}

const goToReminders = () => {
  router.push('/health/reminders')
}

const goToAddRecord = () => {
  router.push('/health/records')
}

onMounted(() => {
  loadData()
})
</script>
