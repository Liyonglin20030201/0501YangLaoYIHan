<template>
  <div>
    <h2 class="page-title">活动报名</h2>
    
    <el-card class="card-container">
      <div style="margin-bottom: 20px">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select
              v-model="queryParams.category"
              placeholder="选择活动分类"
              clearable
              style="width: 100%"
              @change="handleFilter"
            >
              <el-option
                v-for="cat in categories"
                :key="cat.key"
                :label="cat.label"
                :value="cat.key"
              />
            </el-select>
          </el-col>
          <el-col :span="6">
            <el-select
              v-model="queryParams.status"
              placeholder="选择活动状态"
              clearable
              style="width: 100%"
              @change="handleFilter"
            >
              <el-option label="招募中" value="published" />
              <el-option label="已结束" value="completed" />
            </el-select>
          </el-col>
        </el-row>
      </div>
      
      <el-row :gutter="20" v-loading="loading">
        <el-col
          :span="8"
          v-for="activity in activityList"
          :key="activity._id"
          style="margin-bottom: 20px"
        >
          <el-card class="activity-card" @click="goToDetail(activity._id)">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center">
                <span style="font-weight: 600; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap">
                  {{ activity.title }}
                </span>
                <el-tag :type="getActivityStatusType(activity.status)" size="small">
                  {{ getActivityStatusLabel(activity.status) }}
                </el-tag>
              </div>
            </template>
            
            <div style="height: 150px; background: #f5f7fa; border-radius: 8px; margin-bottom: 15px; display: flex; align-items: center; justify-content: center">
              <el-icon :size="60" style="color: #409eff">
                <Calendar />
              </el-icon>
            </div>
            
            <p style="color: #909399; font-size: 14px; margin-bottom: 10px; height: 40px; overflow: hidden">
              {{ activity.description }}
            </p>
            
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="活动时间">
                {{ formatDate(activity.startDate) }}
              </el-descriptions-item>
              <el-descriptions-item label="活动地点">
                {{ activity.location }}
              </el-descriptions-item>
              <el-descriptions-item label="报名情况">
                <el-progress
                  :percentage="Math.round(activity.currentParticipants / activity.maxParticipants * 100)"
                  :status="activity.currentParticipants >= activity.maxParticipants ? 'exception' : ''"
                />
                <span style="display: block; text-align: center; margin-top: 5px; color: #909399">
                  {{ activity.currentParticipants }}/{{ activity.maxParticipants }}人
                </span>
              </el-descriptions-item>
            </el-descriptions>
          </el-card>
        </el-col>
      </el-row>
      
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.limit"
        :page-sizes="[9, 18, 27]"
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
import activityApi from '@/api/activity'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const activityList = ref([])
const categories = ref([])
const total = ref(0)

const queryParams = reactive({
  page: 1,
  limit: 9,
  category: '',
  status: 'published'
})

const categoryMap = {
  entertainment: '文娱活动',
  education: '教育培训',
  exercise: '健身运动',
  social: '社交聚会',
  health: '健康讲座',
  other: '其他活动'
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
  return categoryMap[key] || key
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

const loadActivities = async () => {
  loading.value = true
  try {
    const response = await activityApi.getList(queryParams)
    if (response.success) {
      activityList.value = response.data.activities
      total.value = response.data.pagination.total
      categories.value = response.data.categories
    }
  } catch (error) {
    console.error('加载活动列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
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

onMounted(() => {
  loadActivities()
})
</script>
