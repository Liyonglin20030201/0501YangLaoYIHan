<template>
  <div>
    <el-button type="primary" text @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回
    </el-button>
    
    <h2 class="page-title" style="margin-top: 20px">预约服务</h2>
    
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">服务信息</span>
          </template>
          
          <el-descriptions :column="2" border v-loading="loading">
            <el-descriptions-item label="服务名称">
              <span style="font-weight: 600">{{ service.name }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="服务分类">
              {{ getCategoryLabel(service.category) }}
            </el-descriptions-item>
            <el-descriptions-item label="服务价格">
              <span style="color: #f56c6c; font-size: 20px; font-weight: 600">
                ¥{{ service.price }}
              </span>
              <span style="color: #909399">/{{ service.unit }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="服务时长">
              {{ service.duration }}分钟
            </el-descriptions-item>
            <el-descriptions-item label="服务描述" :span="2">
              {{ service.description }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
        
        <el-card class="card-container" style="margin-top: 20px">
          <template #header>
            <span style="font-weight: 600">预约信息</span>
          </template>
          
          <el-form
            ref="orderFormRef"
            :model="orderForm"
            :rules="orderRules"
            label-width="100px"
            style="max-width: 500px"
          >
            <el-form-item label="预约日期" prop="serviceDate">
              <el-date-picker
                v-model="orderForm.serviceDate"
                type="date"
                placeholder="选择预约日期"
                :disabled-date="disabledDate"
                style="width: 100%"
              />
            </el-form-item>
            
            <el-form-item label="预约时段" prop="timeSlot">
              <el-select
                v-model="orderForm.timeSlot"
                placeholder="请选择预约时段"
                style="width: 100%"
              >
                <el-option label="上午 09:00-10:00" value="09:00-10:00" />
                <el-option label="上午 10:00-11:00" value="10:00-11:00" />
                <el-option label="上午 11:00-12:00" value="11:00-12:00" />
                <el-option label="下午 14:00-15:00" value="14:00-15:00" />
                <el-option label="下午 15:00-16:00" value="15:00-16:00" />
                <el-option label="下午 16:00-17:00" value="16:00-17:00" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="联系人" prop="contactPerson">
              <el-input
                v-model="orderForm.contactPerson"
                placeholder="请输入联系人姓名"
              />
            </el-form-item>
            
            <el-form-item label="联系电话" prop="contactPhone">
              <el-input
                v-model="orderForm.contactPhone"
                placeholder="请输入联系电话"
                maxlength="11"
              />
            </el-form-item>
            
            <el-form-item label="服务地址" prop="address">
              <el-input
                v-model="orderForm.address"
                type="textarea"
                :rows="2"
                placeholder="请输入服务地址"
              />
            </el-form-item>
            
            <el-form-item label="备注">
              <el-input
                v-model="orderForm.notes"
                type="textarea"
                :rows="2"
                placeholder="请输入备注信息（选填）"
              />
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      
      <el-col :span="8">
        <el-card class="card-container">
          <template #header>
            <span style="font-weight: 600">订单摘要</span>
          </template>
          
          <div style="margin-bottom: 20px">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px">
              <span style="color: #909399">服务项目</span>
              <span>{{ service.name }}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px">
              <span style="color: #909399">服务单价</span>
              <span>¥{{ service.price }}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px">
              <span style="color: #909399">服务数量</span>
              <span>{{ orderForm.quantity }} 次</span>
            </div>
            <el-divider />
            <div style="display: flex; justify-content: space-between; align-items: center">
              <span style="font-weight: 600">应付金额</span>
              <span style="color: #f56c6c; font-size: 24px; font-weight: 600">
                ¥{{ orderForm.totalAmount }}
              </span>
            </div>
          </div>
          
          <el-button
            type="primary"
            size="large"
            :loading="submitting"
            @click="handleSubmit"
            style="width: 100%"
          >
            提交预约
          </el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import serviceApi from '@/api/service'
import orderApi from '@/api/order'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const submitting = ref(false)
const orderFormRef = ref(null)
const service = ref({})

const orderForm = reactive({
  serviceId: '',
  serviceDate: '',
  timeSlot: '',
  contactPerson: '',
  contactPhone: '',
  address: '',
  notes: '',
  quantity: 1
})

const totalAmount = computed(() => {
  return (service.value.price || 0) * orderForm.quantity
})

watch(totalAmount, (val) => {
  orderForm.totalAmount = val
})

const orderRules = {
  serviceDate: [
    { required: true, message: '请选择预约日期', trigger: 'change' }
  ],
  timeSlot: [
    { required: true, message: '请选择预约时段', trigger: 'change' }
  ],
  contactPerson: [
    { required: true, message: '请输入联系人姓名', trigger: 'blur' }
  ],
  contactPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        const reg = /^1[3-9]\d{9}$/
        if (!reg.test(value)) {
          callback(new Error('请输入正确的手机号'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  address: [
    { required: true, message: '请输入服务地址', trigger: 'blur' }
  ]
}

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

const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7
}

const loadService = async () => {
  loading.value = true
  try {
    const serviceId = route.params.serviceId
    orderForm.serviceId = serviceId
    const response = await serviceApi.getDetail(serviceId)
    if (response.success) {
      service.value = response.data
      orderForm.totalAmount = response.data.price
    }
    
    if (userStore.userInfo) {
      orderForm.contactPerson = userStore.userInfo.realName || ''
      orderForm.contactPhone = userStore.userInfo.phone || ''
      orderForm.address = userStore.userInfo.address || ''
    }
  } catch (error) {
    console.error('加载服务信息失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!orderFormRef.value) return
  
  await orderFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const response = await orderApi.create({
          ...orderForm,
          serviceDate: dayjs(orderForm.serviceDate).format('YYYY-MM-DD')
        })
        if (response.success) {
          ElMessage.success('预约成功')
          router.push('/orders')
        } else {
          ElMessage.error(response.message || '预约失败')
        }
      } catch (error) {
        console.error('提交预约失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

onMounted(() => {
  loadService()
})
</script>
