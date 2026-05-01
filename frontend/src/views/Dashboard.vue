<template>
  <div>
    <div class="welcome-container">
      <h2 class="welcome-title">
        <el-icon :size="36" style="color: #409eff; margin-right: 15px">
          <Sunny />
        </el-icon>
        您好，{{ userStore.userInfo?.realName }}
        <span style="font-size: 20px; color: #909399">
          ({{ userStore.userInfo?.role === 'elder' ? '老人用户' : '家属用户' }})
        </span>
      </h2>
      <p class="welcome-subtitle">欢迎来到养老驿站服务平台</p>
      
      <div class="feature-grid">
        <div class="feature-item" @click="$router.push('/services')">
        <div class="feature-icon" style="color: #409eff">
          <el-icon :size="48"><Service /></el-icon>
        </div>
        <div class="feature-title">服务项目</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">保洁、陪护、医疗等</p>
        </div>
        
        <div class="feature-item" @click="$router.push('/orders')">
        <div class="feature-icon" style="color: #67c23a">
          <el-icon :size="48"><Document /></el-icon>
        </div>
        <div class="feature-title">预约订单</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">预约服务、查看订单</p>
        </div>
        
        <div class="feature-item" @click="$router.push('/health')">
        <div class="feature-icon" style="color: #e6a23c">
          <el-icon :size="48"><FirstAidKit /></el-icon>
        </div>
        <div class="feature-title">健康档案</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">血压、用药记录等</p>
        </div>
        
        <div class="feature-item" @click="$router.push('/activities')">
        <div class="feature-icon" style="color: #f56c6c">
          <el-icon :size="48"><Calendar /></el-icon>
        </div>
        <div class="feature-title">活动报名</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">文娱活动、兴趣班等</p>
        </div>
        
        <div class="feature-item" @click="$router.push('/reviews')">
        <div class="feature-icon" style="color: #909399">
          <el-icon :size="48"><ChatDotRound /></el-icon>
        </div>
        <div class="feature-title">评价反馈</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">服务评价、意见反馈</p>
        </div>
        
        <div class="feature-item" @click="$router.push('/profile')">
        <div class="feature-icon" style="color: #764ba2">
          <el-icon :size="48"><User /></el-icon>
        </div>
        <div class="feature-title">个人中心</div>
        <p style="font-size: 12px; color: #909399; margin-top: 8px">信息维护、密码修改</p>
        </div>
      </div>
    </div>
    
    <el-row :gutter="20" style="margin-top: 40px">
      <el-col :span="8">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>快捷入口</span>
            </div>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="待处理订单">
              <el-tag type="warning">{{ stats.pendingOrders }} 个</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="待参与活动">
              <el-tag type="success">{{ stats.upcomingActivities }} 个</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="今日健康提醒">
              <el-tag type="danger">{{ stats.todayReminders }} 条</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      
      <el-col :span="16">
        <el-card class="box-card">
          <template #header>
            <div class="card-header">
              <span>最新动态</span>
              <el-button text @click="$router.push('/activities')">
                查看更多
              </el-button>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(item in timeline"
              :key="item.id"
              :timestamp="item.time"
              placement="top"
            >
              <el-card>
                <h4>{{ item.title }}</h4>
                <p style="color: #909399; font-size: 14px">{{ item.content }}</p>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import orderApi from '@/api/order'
import activityApi from '@/api/activity'
import healthApi from '@/api/health'

const userStore = useUserStore()

const stats = ref({
  pendingOrders: 0,
  upcomingActivities: 0,
  todayReminders: 0
})

const timeline = ref([
  {
    id: 1,
    title: '平台上线通知',
    content: '欢迎使用养老驿站服务平台，祝您生活愉快！',
    time: '2024-01-01 00:00:00'
  }
])

const loadStats = async () => {
  try {
    const ordersRes = await orderApi.getList({ status: 'pending', limit: 1 })
    stats.value.pendingOrders = ordersRes.data?.pagination?.total || 0
    
    const activitiesRes = await activityApi.getMyActivities({ limit: 1 })
    stats.value.upcomingActivities = activitiesRes.data?.pagination?.total || 0
    
    const remindersRes = await healthApi.getReminders({ isCompleted: false, limit: 1 })
    stats.value.todayReminders = remindersRes.data?.length || 0
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>

<style scoped>
.box-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
