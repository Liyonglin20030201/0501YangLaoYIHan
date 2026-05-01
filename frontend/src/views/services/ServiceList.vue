<template>
  <div>
    <h2 class="page-title">服务项目</h2>
    
    <el-card class="card-container">
      <div style="margin-bottom: 20px">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-select
              v-model="queryParams.category"
              placeholder="选择服务分类"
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
          <el-col :span="8">
            <el-input
              v-model="queryParams.keyword"
              placeholder="搜索服务名称"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #append>
                <el-button :icon="Search" @click="handleSearch" />
              </template>
            </el-input>
          </el-col>
        </el-row>
      </div>
      
      <el-row :gutter="20" v-loading="loading">
        <el-col
          :span="6"
          v-for="service in serviceList"
          :key="service._id"
          style="margin-bottom: 20px"
        >
          <el-card class="service-card" @click="goToDetail(service._id)">
            <template #header>
              <div style="display: flex; justify-content: space-between; align-items: center">
                <span style="font-weight: 600">{{ service.name }}</span>
                <el-tag :type="getStatusType(service.status)">
                  {{ service.status === 'available' ? '可预约' : '暂不可用' }}
                </el-tag>
              </div>
            </template>
            
            <div style="height: 120px; background: #f5f7fa; border-radius: 8px; margin-bottom: 15px; display: flex; align-items: center; justify-content: center">
              <el-icon :size="60" style="color: #409eff">
                <Service />
              </el-icon>
            </div>
            
            <p style="color: #909399; font-size: 14px; margin-bottom: 10px; height: 40px; overflow: hidden">
              {{ service.description }}
            </p>
            
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div>
                <span style="color: #f56c6c; font-size: 20px; font-weight: 600">
                  ¥{{ service.price }}
                </span>
                <span style="color: #909399; font-size: 12px">/{{ service.unit }}</span>
              </div>
              <el-rate
                v-model="service.averageRating"
                disabled
                :max="5"
                show-text
                text-color="#909399"
              />
            </div>
          </el-card>
        </el-col>
      </el-row>
      
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.limit"
        :page-sizes="[10, 20, 30, 50]"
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
import serviceApi from '@/api/service'

const router = useRouter()

const loading = ref(false)
const serviceList = ref([])
const categories = ref([])
const total = ref(0)

const queryParams = reactive({
  page: 1,
  limit: 12,
  category: '',
  keyword: '',
  status: 'available'
})

const getStatusType = (status) => {
  return status === 'available' ? 'success' : 'info'
}

const loadServices = async () => {
  loading.value = true
  try {
    const response = await serviceApi.getList(queryParams)
    if (response.success) {
      serviceList.value = response.data.services
      total.value = response.data.pagination.total
      categories.value = response.data.categories
    }
  } catch (error) {
    console.error('加载服务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleFilter = () => {
  queryParams.page = 1
  loadServices()
}

const handleSearch = () => {
  queryParams.page = 1
  loadServices()
}

const handleSizeChange = () => {
  queryParams.page = 1
  loadServices()
}

const handleCurrentChange = () => {
  loadServices()
}

const goToDetail = (id) => {
  router.push(`/services/${id}`)
}

onMounted(() => {
  loadServices()
})
</script>
