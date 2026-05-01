<template>
  <div>
    <el-button type="primary" text @click="goBack">
      <el-icon><ArrowLeft /></el-icon>
      返回订单列表
    </el-button>
    
    <h2 class="page-title" style="margin-top: 20px">订单详情</h2>
    
    <el-card class="card-container" v-loading="loading">
      <template #header>
        <div style="display: flex; justify-content: space-between; align-items: center">
          <span style="font-weight: 600">订单信息</span>
          <span :class="['status-badge', `status-${order.status}`]">
            {{ getStatusLabel(order.status) }}
          </span>
        </div>
      </template>
      
      <el-descriptions :column="2" border>
        <el-descriptions-item label="订单编号">
          {{ order.orderNo }}
        </el-descriptions-item>
        <el-descriptions-item label="订单状态">
          <span :class="['status-badge', `status-${order.status}`]">
            {{ getStatusLabel(order.status) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="服务名称">
          <span style="font-weight: 600">{{ order.serviceName }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="服务类型">
          {{ getCategoryLabel(order.serviceCategory) }}
        </el-descriptions-item>
        <el-descriptions-item label="预约日期">
          {{ formatDate(order.serviceDate) }}
        </el-descriptions-item>
        <el-descriptions-item label="预约时段">
          {{ order.timeSlot }}
        </el-descriptions-item>
        <el-descriptions-item label="联系人">
          {{ order.contactPerson }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ order.contactPhone }}
        </el-descriptions-item>
        <el-descriptions-item label="服务地址" :span="2">
          {{ order.address }}
        </el-descriptions-item>
        <el-descriptions-item label="服务单价">
          ¥{{ order.price }}
        </el-descriptions-item>
        <el-descriptions-item label="服务数量">
          {{ order.quantity }} 次
        </el-descriptions-item>
        <el-descriptions-item label="订单金额">
          <span style="color: #f56c6c; font-size: 18px; font-weight: 600">
            ¥{{ order.totalAmount }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item label="下单时间">
          {{ formatDateTime(order.createdAt) }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">
          {{ order.notes || '无' }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>
    
    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <span style="font-weight: 600">服务人员</span>
      </template>
      
      <el-descriptions :column="2" border v-if="order.providerName">
        <el-descriptions-item label="服务人员">
          {{ order.providerName }}
        </el-descriptions-item>
        <el-descriptions-item label="联系电话">
          {{ order.providerPhone || '暂无' }}
        </el-descriptions-item>
      </el-descriptions>
      
      <el-empty v-else description="服务人员尚未分配" />
    </el-card>
    
    <el-card class="card-container" style="margin-top: 20px">
      <template #header>
        <span style="font-weight: 600">订单状态变更记录</span>
      </template>
      
      <el-timeline v-if="order.statusHistory && order.statusHistory.length > 0">
        <el-timeline-item
          v-for="(item in order.statusHistory"
          :key="item._id"
          :timestamp="formatDateTime(item.updatedAt)"
          placement="top"
        >
          <div style="display: flex; align-items: center">
            <span :class="['status-badge', `status-${item.status}`]">
              {{ getStatusLabel(item.status) }}
            </span>
            <span style="margin-left: 10px; color: #909399">
              {{ item.remark }}
            </span>
          </div>
        </el-timeline-item>
      </el-timeline>
      
      <el-empty v-else description="暂无状态变更记录" />
    </el-card>
    
    <div style="margin-top: 20px; text-align: center">
      <el-button
        v-if="order.status === 'pending'"
        type="success"
        size="large"
        :loading="paying"
        @click="handlePay"
      >
        立即支付
      </el-button>
      <el-button
        v-if="order.status === 'pending' || order.status === 'confirmed'"
        type="danger"
        size="large"
        @click="handleCancel"
      >
        取消订单
      </el-button>
      <el-button
        v-if="order.status === 'completed' && !order.hasReviewed"
        type="primary"
        size="large"
        @click="goToReview"
      >
        发表评价
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import orderApi from '@/api/order'
import dayjs from 'dayjs'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const paying = ref(false)
const order = ref({})

const categoryMap = {
  cleaning: '保洁服务',
  care: '陪护服务',
  medical: '医疗服务',
  rehabilitation: '康复服务',
  nutrition: '营养服务',
  entertainment: '文娱服务'
}

const statusMap = {
  pending: '待确认',
  confirmed: '已确认',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  refunded: '已退款'
}

const getCategoryLabel = (key) => {
  return categoryMap[key] || key
}

const getStatusLabel = (key) => {
  return statusMap[key] || key
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const formatDateTime = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const loadOrder = async () => {
  loading.value = true
  try {
    const orderId = route.params.id
    const response = await orderApi.getDetail(orderId)
    if (response.success) {
      order.value = response.data
    }
  } catch (error) {
    console.error('加载订单详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/orders')
}

const goToReview = () => {
  router.push(`/reviews/create/${order.value._id}`)
}

const handlePay = () => {
  ElMessageBox.confirm(`确认支付订单 ${order.value.orderNo}，金额 ¥${order.value.totalAmount}？`, '支付确认', {
    confirmButtonText: '确认支付',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    paying.value = true
    try {
      const response = await orderApi.pay(order.value._id)
      if (response.success) {
        ElMessage.success('支付成功，订单已确认')
        loadOrder()
      } else {
        ElMessage.error(response.message || '支付失败')
        loadOrder()
      }
    } catch (error) {
      console.error('支付失败:', error)
      loadOrder()
    } finally {
      paying.value = false
    }
  }).catch(() => {})
}

const handleCancel = () => {
  ElMessageBox.confirm('确定要取消这个订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await orderApi.cancel(order.value._id, '用户取消订单')
      if (response.success) {
        ElMessage.success('订单已取消')
        loadOrder()
      } else {
        ElMessage.error(response.message || '取消失败')
      }
    } catch (error) {
      console.error('取消订单失败:', error)
    }
  }).catch(() => {})
}

onMounted(() => {
  loadOrder()
})
</script>
