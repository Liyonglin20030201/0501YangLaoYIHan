<template>
  <div>
    <h2 class="page-title">评价反馈</h2>
    
    <el-card class="card-container">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="我的评价" name="my">
          <template #label>
            <span>我的评价</span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="全部评价" name="all">
          <template #label>
            <span>全部评价</span>
          </template>
        </el-tab-pane>
      </el-tabs>
      
      <div v-if="activeTab === 'my'" style="margin-top: 20px">
        <div v-if="myReviews.length > 0">
          <div
            v-for="review in myReviews"
            :key="review._id"
            class="review-item"
            style="padding: 20px 0"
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
            <p style="color: #606266; margin: 15px 0 0 50px; line-height: 1.6">
              {{ review.content }}
            </p>
            <div style="margin: 10px 0 0 50px; color: #909399; font-size: 12px">
              服务: {{ review.providerName || '养老驿站' }}
            </div>
            <div style="margin: 10px 0 0 50px">
              <el-button type="primary" text size="small" @click="handleEdit(review)">
                编辑
              </el-button>
              <el-button type="danger" text size="small" @click="handleDelete(review)">
                删除
              </el-button>
            </div>
            
            <div
              v-if="review.reply"
              style="margin: 15px 0 0 50px; padding: 15px; background: #f5f7fa; border-radius: 8px"
            >
              <div style="font-weight: 600; margin-bottom: 5px">
                <el-tag type="info" size="small" style="margin-right: 10px">商家回复</el-tag>
                {{ formatDate(review.reply.createdAt) }}
              </div>
              <p style="color: #606266; margin: 0">{{ review.reply.content }}</p>
            </div>
          </div>
        </div>
        
        <el-empty v-else description="暂无评价，快去服务后发表评价吧" />
      </div>
      
      <div v-else style="margin-top: 20px">
        <div v-if="statistics" style="margin-bottom: 30px; padding: 20px; background: #f5f7fa; border-radius: 12px">
          <el-row :gutter="30">
            <el-col :span="6" style="text-align: center">
              <div style="font-size: 36px; font-weight: 600; color: #f7ba2a">
                {{ statistics.averageRating || 0 }}
              </div>
              <div style="color: #909399; font-size: 14px">综合评分</div>
            </el-col>
            <el-col :span="18">
              <div
                v-for="i in 5"
                :key="i"
                style="display: flex; align-items: center; margin-bottom: 5px"
              >
                <span style="width: 60px; color: #606266">{{ i }}星</span>
                <el-progress
                  :percentage="getRatingPercentage(i)"
                  :stroke-width="10"
                  style="flex: 1; margin: 0 10px"
                />
                <span style="width: 50px; color: #909399; text-align: right">
                  {{ statistics.ratingCounts?.[i] || 0 }}条
                </span>
              </div>
            </el-col>
          </el-row>
        </div>
        
        <div v-if="allReviews.length > 0">
          <div
            v-for="review in allReviews"
            :key="review._id"
            class="review-item"
            style="padding: 20px 0"
          >
            <div class="review-header">
              <div class="review-avatar">
                {{ review.isAnonymous ? '匿' : review.userName?.charAt(0) || '用' }}
              </div>
              <div>
                <div style="font-weight: 600">
                  {{ review.isAnonymous ? '匿名用户' : review.userName }}
                </div>
                <div style="display: flex; align-items: center; margin-top: 5px">
                  <el-rate v-model="review.rating" disabled :max="5" />
                  <span style="margin-left: 10px; color: #909399; font-size: 12px">
                    {{ formatDate(review.createdAt) }}
                  </span>
                </div>
              </div>
            </div>
            <p style="color: #606266; margin: 15px 0 0 50px; line-height: 1.6">
              {{ review.content }}
            </p>
            <div v-if="review.providerName" style="margin: 10px 0 0 50px; color: #909399; font-size: 12px">
              服务人员: {{ review.providerName }}
            </div>
            
            <div
              v-if="review.reply"
              style="margin: 15px 0 0 50px; padding: 15px; background: #f5f7fa; border-radius: 8px"
            >
              <div style="font-weight: 600; margin-bottom: 5px">
                <el-tag type="info" size="small" style="margin-right: 10px">商家回复</el-tag>
                {{ formatDate(review.reply.createdAt) }}
              </div>
              <p style="color: #606266; margin: 0">{{ review.reply.content }}</p>
            </div>
          </div>
        </div>
        
        <el-empty v-else description="暂无评价" />
        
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
      </div>
    </el-card>
    
    <el-dialog
      v-model="dialogVisible"
      title="编辑评价"
      width="500px"
    >
      <el-form
        ref="reviewFormRef"
        :model="reviewForm"
        :rules="reviewRules"
        label-width="80px"
      >
        <el-form-item label="评分" prop="rating">
          <el-rate v-model="reviewForm.rating" :max="5" show-text />
        </el-form-item>
        <el-form-item label="评价内容" prop="content">
          <el-input
            v-model="reviewForm.content"
            type="textarea"
            :rows="4"
            placeholder="请输入评价内容"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmitEdit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import reviewApi from '@/api/review'
import dayjs from 'dayjs'

const activeTab = ref('my')
const myReviews = ref([])
const allReviews = ref([])
const statistics = ref(null)
const total = ref(0)
const dialogVisible = ref(false)
const submitting = ref(false)
const reviewFormRef = ref(null)

const queryParams = reactive({
  page: 1,
  limit: 10
})

const reviewForm = reactive({
  _id: '',
  rating: 5,
  content: ''
})

const reviewRules = {
  rating: [
    { required: true, message: '请选择评分', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入评价内容', trigger: 'blur' }
  ]
}

const formatDate = (date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const getRatingPercentage = (rating) => {
  if (!statistics.value || !statistics.value.totalCount) return 0
  return Math.round(((statistics.value.ratingCounts?.[rating] || 0) / statistics.value.totalCount) * 100)
}

const loadMyReviews = async () => {
  try {
    const response = await reviewApi.getMyReviews({ limit: 100 })
    if (response.success) {
      myReviews.value = response.data.reviews
    }
  } catch (error) {
    console.error('加载我的评价失败:', error)
  }
}

const loadAllReviews = async () => {
  try {
    const response = await reviewApi.getList(queryParams)
    if (response.success) {
      allReviews.value = response.data.reviews
      total.value = response.data.pagination.total
      statistics.value = response.data.statistics
    }
  } catch (error) {
    console.error('加载全部评价失败:', error)
  }
}

const handleSizeChange = () => {
  queryParams.page = 1
  loadAllReviews()
}

const handleCurrentChange = () => {
  loadAllReviews()
}

const handleEdit = (review) => {
  const hoursDiff = (Date.now() - new Date(review.createdAt).getTime()) / (1000 * 60 * 60)
  if (hoursDiff > 24) {
    ElMessage.warning('评价发表超过24小时无法修改')
    return
  }
  
  reviewForm._id = review._id
  reviewForm.rating = review.rating
  reviewForm.content = review.content
  dialogVisible.value = true
}

const handleDelete = (review) => {
  ElMessageBox.confirm('确定要删除这条评价吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await reviewApi.delete(review._id)
      if (response.success) {
        ElMessage.success('删除成功')
        loadMyReviews()
      } else {
        ElMessage.error(response.message || '删除失败')
      }
    } catch (error) {
      console.error('删除评价失败:', error)
    }
  }).catch(() => {})
}

const handleSubmitEdit = async () => {
  if (!reviewFormRef.value) return
  
  await reviewFormRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const response = await reviewApi.update(reviewForm._id, {
          rating: reviewForm.rating,
          content: reviewForm.content
        })
        if (response.success) {
          ElMessage.success('更新成功')
          dialogVisible.value = false
          loadMyReviews()
        } else {
          ElMessage.error(response.message || '更新失败')
        }
      } catch (error) {
        console.error('更新评价失败:', error)
      } finally {
        submitting.value = false
      }
    }
  })
}

watch(activeTab, (val) => {
  if (val === 'my') {
    loadMyReviews()
  } else {
    loadAllReviews()
  }
})

onMounted(() => {
  loadMyReviews()
})
</script>
