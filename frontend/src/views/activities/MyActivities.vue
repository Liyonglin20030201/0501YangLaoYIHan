<template>
  <div>
    <h2 class="page-title">我的活动</h2>
    
    <el-card class="card-container">
      <el-tabs v-model="activeTab" @tab-click="handleTabChange">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="即将开始" name="upcoming" />
        <el-tab-pane label="已结束" name="completed" />
      </el-tabs>
      
      <el-table :data="activityList" v-loading="loading" style="margin-top: 20px">
        <el-table-column prop="title" label="活动名称" width="250">
          <template #default="{ row }">
            <el-button type="primary" text @click="goToDetail(row._id)">
              {{ row.title }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="category" label="活动类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getCategoryType(row.category)" size="small">
              {{ getCategoryLabel(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="活动时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.startDate) }}
          </template>
        </el-table-column>
        <el-table-column prop="location" label="活动地点" width="150" show-overflow-tooltip />
        <el-table-column label="报名状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getRegistrationStatusType(getMyRegistration(row)?.status)" size="small">
              {{ getRegistrationStatusLabel(getMyRegistration(row)?.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="活动状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getActivityStatusType(row.status)" size="small">
              {{ getActivityStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="goToDetail(row._id)">
              查看
            </el-button>
            <el-button
              v-if="row.status === 'published' && getMyRegistration(row)?.status === 'registered'"
              type="danger"
              text
              size="small"
              @click="handleCancel(row)"
            >
              取消报名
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import activityApi from '@/api/activity'
import dayjs from 'dayjs'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const activeTab = ref('all')
const activityList = ref([])
const total = ref(0)

const queryParams = reactive({
  page: 1,
  limit: 10
})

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

const registrationStatusMap = {
  registered: { label: '已报名', type: 'success' },
  attended: { label: '已参与', type: 'primary' },
  cancelled: { label: '已取消', type: 'info' }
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

const getRegistrationStatusLabel = (status) => {
  return registrationStatusMap[status]?.label || status
}

const getRegistrationStatusType = (status) => {
  return registrationStatusMap[status]?.type || 'info'
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const getMyRegistration = (activity) => {
  if (!activity.participants || !userStore.userInfo) return null
  return activity.participants.find(
    p => p.userId && p.userId.toString() === userStore.userInfo.id
  )
}

const loadActivities = async () => {
  loading.value = true
  try {
    const response = await activityApi.getMyActivities(queryParams)
    if (response.success) {
      let activities = response.data.activities
      
      if (activeTab.value === 'upcoming') {
        activities = activities.filter(a => new Date(a.startDate) > new Date())
      } else if (activeTab.value === 'completed') {
        activities = activities.filter(a => new Date(a.endDate) < new Date())
      }
      
      activityList.value = activities
      total.value = response.data.pagination.total
    }
  } catch (error) {
    console.error('加载我的活动失败:', error)
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  queryParams.page = 1
  loadActivities()
}

const handleSizeChange = () => {
  queryParams.page = 1
  loadActivities()
}

const handleCurrentChange = () => {
  loadActivities()
}

const goToDetail = (id) => {
  router.push(`/activities/${id}`)
}

const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消报名吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await activityApi.cancelRegistration(row._id)
      if (response.success) {
        ElMessage.success('已取消报名')
        loadActivities()
      } else {
        ElMessage.error(response.message || '取消失败')
      }
    } catch (error) {
      console.error('取消报名失败:', error)
    }
  }).catch(() => {})
}

onMounted(() => {
  loadActivities()
})
</script>
