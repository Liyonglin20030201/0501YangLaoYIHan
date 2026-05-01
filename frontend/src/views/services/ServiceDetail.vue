<template>
  <div>
    <el-button type="primary" text @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回服务列表
    </el-button>
    
    <el-card class="card-container" style="margin-top: 20px" v-loading="loading">
      <el-row :gutter="40">
        <el-col :span="10">
          <div style="height: 300px; background: #f5f7fa; border-radius: 12px; display: flex; align-items: center; justify-content: center">
            <el-icon :size="120" style="color: #409eff">
              <Service />
            </el-icon>
          </div>
        </el-col>
        
        <el-col :span="14">
          <h2 style="font-size: 28px; font-weight: 600; margin-bottom: 15px">
            {{ service.name }}
          </h2>
          
          <div style="display: flex; align-items: center; margin-bottom: 20px">
            <el-rate
              v-model="service.averageRating"
              disabled
              show-text
              text-color="#909399"
            />
            <span style="margin-left: 15px; color: #909399">
              {{ service.reviewCount }} 人评价
            </span>
          </div>
          
          <div style="margin-bottom: 20px">
            <span style="color: #f56c6c; font-size: 36px; font-weight: 600">
              ¥{{ service.price }}
            </span>
            <span style="color: #909399; font-size: 16px; margin-left: 5px">
              /{{ service.unit }}
            </span>
            <span style="margin-left: 20px; color: #909399">
              服务时长: {{ service.duration }}分钟
            </span>
          </div>
          
          <el-divider>服务介绍</el-divider>
          
          <p style="color: #606266; line-height: 1.8; margin-bottom: 20px">
            {{ service.detailedDescription || service.description }}
          </p>
          
          <el-descriptions :column="2" border style="margin-bottom: 20px">
            <el-descriptions-item label="服务分类">
              {{ getCategoryLabel(service.category) }}
            </el-descriptions-item>
            <el-descriptions-item label="服务状态">
              <el-tag :type="service.status === 'available' ? 'success' : 'info'">
                {{ service.status === 'available' ? '可预约' : '暂不可用' }}
              </el-tag>
            </el-descriptions-item>
          </el-descriptions>
          
          <div v-if="service.requirements && service.requirements.length > 0">
            <h4 style="margin-bottom: 10px; font-weight: 600">服务须知</h4>
            <ul>
              <li v-for="(req, index) in service.requirements" :key="index" style="color: #606266; margin-bottom: 5px">
                {{ req }}
              </li>
            </ul>
          </div>
          
          <div style="margin-top: 30px">
            <el-button
              type="primary"
              size="large"
              :disabled="service.status !== 'available'"
              @click="goToOrder"
            >
              立即预约
            </el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>
    
    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <span style="font-weight: 600">用户评价</span>
      </template>
      
      <div v-if="reviews.length === 0">
        <el-empty description="暂无评价" />
      </div>
      
      <div v-else>
        <div
          v-for="review in reviews"
          :key="review._id"
          class="review-item"
        >
          <div class="review-header">
            <div class="review-avatar">
              {{ review.userName?.charAt(0) || '用' }}
            </div>
            <div>
              <div style="font-weight: 600">{{ review.userName }}</div>
              <div style="display: flex; align-items: center; margin-top: 5px">
                <el-rate v-model="review.rating" disabled :max="5" />
                <span style="margin-left: 10px; color: #909399; font-size: 12px">
                  {{ formatDate(review.createdAt) }}
                </span>
              </div>
            </div>
          </div>
          <p style="color: #606266; margin-left: 50px">{{ review.content }}</p>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import serviceApi from '@/api/service'
import reviewApi from '@/api/review'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const service = ref({})
const reviews = ref([])

const categoryMap = {
  cleaning: '保洁服务',
  care: '陪护服务',
  medical: '医疗服务',
  rehabilitation: '康复服务',
  nutrition: '营养服务',
  entertainment: '文娱服务'
}

const getCategoryLabel = (key) => {
  return categoryMap[key] || key
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const loadService = async () => {
  loading.value = true
  try {
    const serviceId = route.params.id
    const serviceRes = await serviceApi.getDetail(serviceId)
    if (serviceRes.success) {
      service.value = serviceRes.data
    }
    
    const reviewRes = await reviewApi.getList({ serviceId, limit: 5 })
    if (reviewRes.success) {
      reviews.value = reviewRes.data.reviews
    }
  } catch (error) {
    console.error('加载服务详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/services')
}

const goToOrder = () => {
  router.push(`/orders/create/${service.value._id}`)
}

onMounted(() => {
  loadService()
})
</script>
