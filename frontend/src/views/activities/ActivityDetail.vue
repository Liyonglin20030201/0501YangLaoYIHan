<template>
  <div>
    <el-button type="primary" text @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回活动列表
    </el-button>
    
    <el-card class="card-container" style="margin-top: 20px" v-loading="loading">
      <div style="text-align: center; margin-bottom: 30px">
        <el-tag :type="getActivityStatusType(activity.status)" size="large" style="margin-bottom: 15px">
          {{ getActivityStatusLabel(activity.status) }}
        </el-tag>
        <h2 style="font-size: 28px; font-weight: 600; margin-bottom: 15px">
          {{ activity.title }}
        </h2>
        <div style="color: #909399">
          <el-tag v-if="activity.category" :type="getCategoryType(activity.category)" size="small" style="margin-right: 10px">
            {{ getCategoryLabel(activity.category) }}
          </el-tag>
          <span style="margin-right: 20px">
            <el-icon><User /></el-icon>
            已报名 {{ activity.currentParticipants || 0 }}/{{ activity.maxParticipants || 50 }} 人
          </span>
          <span>
            <el-icon><View /></el-icon>
            浏览 {{ activity.views || 0 }} 次
          </span>
        </div>
      </div>
      
      <el-row :gutter="40">
        <el-col :span="16">
          <div style="height: 300px; background: #f5f7fa; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px">
            <el-icon :size="100" style="color: #409eff">
              <Calendar />
            </el-icon>
          </div>
          
          <el-divider>活动详情</el-divider>
          
          <p style="color: #606266; line-height: 1.8; white-space: pre-wrap">
            {{ activity.description }}
          </p>
          
          <el-divider v-if="activity.requirements && activity.requirements.length > 0">参与须知</el-divider>
          
          <ul v-if="activity.requirements && activity.requirements.length > 0">
            <li
              v-for="(req, index) in activity.requirements"
              :key="index"
              style="color: #606266; margin-bottom: 8px; line-height: 1.6"
            >
              {{ req }}
            </li>
          </ul>
        </el-col>
        
        <el-col :span="8">
          <el-card>
            <template #header>
              <span style="font-weight: 600">活动信息</span>
            </template>
            
            <el-descriptions :column="1" border>
              <el-descriptions-item label="活动时间">
                {{ formatDate(activity.startDate) }}
              </el-descriptions-item>
              <el-descriptions-item label="结束时间">
                {{ formatDate(activity.endDate) }}
              </el-descriptions-item>
              <el-descriptions-item label="活动地点">
                {{ activity.location }}
              </el-descriptions-item>
              <el-descriptions-item label="主办方">
                {{ activity.organizer || '养老驿站' }}
              </el-descriptions-item>
              <el-descriptions-item label="联系人">
                {{ activity.contactPerson || '-' }}
              </el-descriptions-item>
              <el-descriptions-item label="联系电话">
                {{ activity.contactPhone || '-' }}
              </el-descriptions-item>
            </el-descriptions>
            
            <div style="margin-top: 20px">
              <el-progress
                :percentage="Math.round((activity.currentParticipants || 0) / (activity.maxParticipants || 50) * 100)"
                :status="(activity.currentParticipants || 0) >= (activity.maxParticipants || 50) ? 'exception' : ''"
              />
              <p style="text-align: center; margin-top: 10px; color: #909399">
                剩余名额: {{ (activity.maxParticipants || 50) - (activity.currentParticipants || 0) }} 个
              </p>
            </div>
            
            <div style="margin-top: 20px">
              <template v-if="activity.status === 'published'">
                <template v-if="!isRegistered">
                  <el-button
                    type="primary"
                    size="large"
                    :loading="registering"
                    :disabled="(activity.currentParticipants || 0) >= (activity.maxParticipants || 50)"
                    @click="handleRegister"
                    style="width: 100%"
                  >
                    立即报名
                  </el-button>
                  <p v-if="(activity.currentParticipants || 0) >= (activity.maxParticipants || 50)" style="text-align: center; color: #f56c6c; margin-top: 10px">
                    名额已满
                  </p>
                </template>
                <template v-else>
                  <el-button
                    type="danger"
                    size="large"
                    :loading="cancelling"
                    @click="handleCancelRegistration"
                    style="width: 100%"
                  >
                    取消报名
                  </el-button>
                  <p style="text-align: center; color: #67c23a; margin-top: 10px">
                    <el-icon><SuccessFilled /></el-icon>
                    您已报名成功
                  </p>
                </template>
              </template>
              <el-button
                v-else
                type="info"
                size="large"
                disabled
                style="width: 100%"
              >
                {{ getActivityStatusLabel(activity.status) }}
              </el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import activityApi from '@/api/activity'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const registering = ref(false)
const cancelling = ref(false)
const activity = ref({})
const isRegistered = ref(false)

const categoryMap = {
  entertainment: { label: '文娱活动', type: 'success' },
  education: { label: '教育培训', type: 'primary' },
  exercise: { label: '健身运动', type: 'warning' },
  social: { label: '社交聚会', type: 'danger' },
  health: { label: '健康讲座', type: 'success' },
  other: { label: '其他活动', type: 'info' }
}

const statusMap = {
  draft: { label: '草稿', type: 'info' },
  published: { label: '招募中', type: 'success' },
  registration_closed: { label: '报名截止', type: 'warning' },
  in_progress: { label: '进行中', type: 'primary' },
  completed: { label: '已结束', type: 'info' },
  cancelled: { label: '已取消', type: 'danger' }
}

const getCategoryLabel = (key) => {
  return categoryMap[key]?.label || key
}

const getCategoryType = (key) => {
  return categoryMap[key]?.type || 'info'
}

const getActivityStatusLabel = (status) => {
  return statusMap[status]?.label || status
}

const getActivityStatusType = (status) => {
  return statusMap[status]?.type || 'info'
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const loadActivity = async () => {
  loading.value = true
  try {
    const activityId = route.params.id
    const response = await activityApi.getDetail(activityId)
    if (response.success) {
      activity.value = response.data
      
      if (userStore.userInfo && response.data.participants) {
        isRegistered.value = response.data.participants.some(
          p => p.userId && p.userId.toString() === userStore.userInfo.id
        )
      }
    }
  } catch (error) {
    console.error('加载活动详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/activities')
}

const handleRegister = () => {
  ElMessageBox.confirm('确定要报名参加这个活动吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    registering.value = true
    try {
      const response = await activityApi.register(activity.value._id)
      if (response.success) {
        ElMessage.success('报名成功')
        isRegistered.value = true
        activity.value.currentParticipants++
      } else {
        ElMessage.error(response.message || '报名失败')
      }
    } catch (error) {
      console.error('报名失败:', error)
    } finally {
      registering.value = false
    }
  }).catch(() => {})
}

const handleCancelRegistration = () => {
  ElMessageBox.confirm('确定要取消报名吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    cancelling.value = true
    try {
      const response = await activityApi.cancelRegistration(activity.value._id)
      if (response.success) {
        ElMessage.success('已取消报名')
        isRegistered.value = false
        activity.value.currentParticipants--
      } else {
        ElMessage.error(response.message || '取消失败')
      }
    } catch (error) {
      console.error('取消报名失败:', error)
    } finally {
      cancelling.value = false
    }
  }).catch(() => {})
}

onMounted(() => {
  loadActivity()
})
</script>
