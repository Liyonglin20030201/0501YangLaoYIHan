<template>
  <div>
    <h2 class="page-title">预约订单</h2>
    
    <el-card class="card-container">
      <el-tabs v-model="activeTab" @tab-click="handleTabChange">
        <el-tab-pane label="全部" name="all">
          <template #label>
            <span>全部</span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="待确认" name="pending">
          <template #label>
            <span>待确认</span>
            <el-tag v-if="counts.pending > 0" type="danger" size="small" style="margin-left: 5px">
              {{ counts.pending }}
            </el-tag>
          </template>
        </el-tab-pane>
        <el-tab-pane label="已确认" name="confirmed">
          <template #label>
            <span>已确认</span>
            <el-tag v-if="counts.confirmed > 0" type="warning" size="small" style="margin-left: 5px">
              {{ counts.confirmed }}
            </el-tag>
          </template>
        </el-tab-pane>
        <el-tab-pane label="进行中" name="in_progress">
          <template #label>
            <span>进行中</span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="已完成" name="completed">
          <template #label>
            <span>已完成</span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="已取消" name="cancelled">
          <template #label>
            <span>已取消</span>
          </template>
        </el-tab-pane>
      </el-tabs>
      
      <el-table :data="orderList" v-loading="loading" style="margin-top: 20px">
        <el-table-column prop="orderNo" label="订单编号" width="200">
          <template #default="{ row }">
            <el-button type="primary" text @click="goToDetail(row._id)">
              {{ row.orderNo }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="serviceName" label="服务名称" width="180" />
        <el-table-column prop="serviceCategory" label="服务类型" width="120">
          <template #default="{ row }">
            {{ getCategoryLabel(row.serviceCategory) }}
          </template>
        </el-table-column>
        <el-table-column prop="serviceDate" label="预约时间" width="200">
          <template #default="{ row }">
            {{ formatDate(row.serviceDate) }} {{ row.timeSlot }}
          </template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="金额" width="100">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: 600">¥{{ row.totalAmount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-badge', `status-${row.status}`]">
              {{ getStatusLabel(row.status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" text size="small" @click="goToDetail(row._id)">
              查看
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              text
              size="small"
              :loading="payingRowId === row._id"
              @click="handlePay(row)"
            >
              支付
            </el-button>
            <el-button
              v-if="row.status === 'pending' || row.status === 'confirmed'"
              type="danger"
              text
              size="small"
              @click="handleCancel(row)"
            >
              取消
            </el-button>
            <el-button
              v-if="row.status === 'completed' && !row.hasReviewed"
              type="success"
              text
              size="small"
              @click="goToReview(row._id)"
            >
              评价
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
import { ElMessageBox, ElMessage } from 'element-plus'
import orderApi from '@/api/order'
import dayjs from 'dayjs'

const router = useRouter()

const loading = ref(false)
const payingRowId = ref('')
const activeTab = ref('all')
const orderList = ref([])
const total = ref(0)
const counts = ref({
  pending: 0,
  confirmed: 0
})

const queryParams = reactive({
  page: 1,
  limit: 10,
  status: ''
})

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

const loadOrders = async () => {
  loading.value = true
  try {
    const response = await orderApi.getList(queryParams)
    if (response.success) {
      orderList.value = response.data.orders
      total.value = response.data.pagination.total
    }
  } catch (error) {
    console.error('加载订单列表失败:', error)
  } finally {
    loading.value = false
  }
}

const loadCounts = async () => {
  try {
    const [pendingRes, confirmedRes] = await Promise.all([
      orderApi.getList({ status: 'pending', limit: 1 }),
      orderApi.getList({ status: 'confirmed', limit: 1 })
    ])
    counts.value.pending = pendingRes.data?.pagination?.total || 0
    counts.value.confirmed = confirmedRes.data?.pagination?.total || 0
  } catch (error) {
    console.error('加载订单数量失败:', error)
  }
}

const handleTabChange = () => {
  queryParams.status = activeTab.value === 'all' ? '' : activeTab.value
  queryParams.page = 1
  loadOrders()
}

const handleSizeChange = () => {
  queryParams.page = 1
  loadOrders()
}

const handleCurrentChange = () => {
  loadOrders()
}

const goToDetail = (id) => {
  router.push(`/orders/${id}`)
}

const goToReview = (orderId) => {
  router.push(`/reviews/create/${orderId}`)
}

const handlePay = (row) => {
  ElMessageBox.confirm(`确认支付订单 ${row.orderNo}，金额 ¥${row.totalAmount}？`, '支付确认', {
    confirmButtonText: '确认支付',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    payingRowId.value = row._id
    try {
      const response = await orderApi.pay(row._id)
      if (response.success) {
        ElMessage.success('支付成功，订单已确认')
        loadOrders()
        loadCounts()
      } else {
        ElMessage.error(response.message || '支付失败')
        loadOrders()
        loadCounts()
      }
    } catch (error) {
      console.error('支付失败:', error)
      loadOrders()
      loadCounts()
    } finally {
      payingRowId.value = ''
    }
  }).catch(() => {})
}

const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消这个订单吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await orderApi.cancel(row._id, '用户取消订单')
      if (response.success) {
        ElMessage.success('订单已取消')
        loadOrders()
        loadCounts()
      } else {
        ElMessage.error(response.message || '取消失败')
      }
    } catch (error) {
      console.error('取消订单失败:', error)
    }
  }).catch(() => {})
}

onMounted(() => {
  loadOrders()
  loadCounts()
})
</script>
