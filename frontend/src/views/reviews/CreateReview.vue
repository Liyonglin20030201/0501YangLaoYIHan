<template>
  <div>
    <el-button type="primary" text @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回
    </el-button>
    
    <h2 class="page-title" style="margin-top: 20px">发表评价</h2>
    
    <el-card class="card-container" v-loading="loading">
      <el-divider content-position="left">订单信息</el-divider>
      
      <el-descriptions :column="2" border style="margin-bottom: 30px">
        <el-descriptions-item label="订单编号">
          {{ order.orderNo }}
        </el-descriptions-item>
        <el-descriptions-item label="服务名称">
          {{ order.serviceName }}
        </el-descriptions-item>
        <el-descriptions-item label="服务时间">
          {{ formatDate(order.serviceDate) }} {{ order.timeSlot }}
        </el-descriptions-item>
        <el-descriptions-item label="服务人员">
          {{ order.providerName || '养老驿站' }}
        </el-descriptions-item>
        <el-descriptions-item label="订单金额">
          <span style="color: #f56c6c; font-weight: 600">¥{{ order.totalAmount }}</span>
        </el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">评价内容</el-divider>
      
      <el-form
        ref="reviewFormRef"
        :model="reviewForm"
        :rules="reviewRules"
        label-width="100px"
        style="max-width: 600px"
      >
        <el-form-item label="服务评分" prop="rating">
          <el-rate
            v-model="reviewForm.rating"
            :max="5"
            show-text
            show-score
            text-color="#ff9900"
            score-template="{value} 分"
          />
        </el-form-item>
        
        <el-form-item label="评价内容" prop="content">
          <el-input
            v-model="reviewForm.content"
            type="textarea"
            :rows="5"
            placeholder="请输入您的评价内容，分享您的服务体验"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="匿名评价">
          <el-switch
            v-model="reviewForm.isAnonymous"
            active-text="是"
            inactive-text="否"
          />
          <span style="color: #909399; font-size: 12px; margin-left: 10px">
            开启后，您的真实姓名将不会显示
          </span>
        </el-form-item>
      </el-form>
      
      <div style="margin-top: 30px; text-align: center">
        <el-button size="large" @click="goBack">取消</el-button>
        <el-button
          type="primary"
          size="large"
          :loading="submitting"
          @click="handleSubmit"
        >
          提交评价
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import orderApi from '@/api/order'
import reviewApi from '@/api/review'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const order = ref({})
const reviewFormRef = ref(null)

const reviewForm = reactive({
  orderId: '',
  serviceId: '',
  rating: 5,
  content: '',
  isAnonymous: false
})

const reviewRules = {
  rating: [
    { required: true, message: '请选择评分', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入评价内容', trigger: 'blur' },
    { min: 10, message: '评价内容至少10个字', trigger: 'blur' }
  ]
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const loadOrder = async () => {
  loading.value = true
  try {
    const orderId = route.params.orderId
    reviewForm.orderId = orderId
    
    const response = await orderApi.getDetail(orderId)
    if (response.success) {
      order.value = response.data
      reviewForm.serviceId = response.data.serviceId
    }
  } catch (error) {
    console.error('加载订单信息失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!reviewFormRef.value) return
  
  await reviewFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const response = await reviewApi.create(reviewForm)
        if (response.success) {
          ElMessage.success('评价发表成功')
          router.push('/reviews')
        } else {
          ElMessage.error(response.message || '发表失败')
        }
      } catch (error) {
        console.error('发表评价失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  loadOrder()
})
</script>
