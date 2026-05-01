<template>
  <div>
    <h2 class="page-title">个人中心</h2>
    
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="card-container">
          <div style="text-align: center; padding: 20px">
            <el-avatar :size="80" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)">
              {{ userStore.userInfo?.realName?.charAt(0) || '用' }}
            </el-avatar>
            <h3 style="margin: 15px 0 5px 0; font-size: 18px">{{ userStore.userInfo?.realName }}</h3>
            <el-tag :type="userStore.userInfo?.role === 'elder' ? 'success' : 'primary'">
              {{ userStore.userInfo?.role === 'elder' ? '老人用户' : '家属用户' }}
            </el-tag>
            <p style="color: #909399; margin-top: 10px; font-size: 14px">
              用户名: {{ userStore.userInfo?.username }}
            </p>
          </div>
          
          <el-divider />
          
          <el-menu
            :default-active="activeMenu"
            background-color="#ffffff"
            text-color="#606266"
            active-text-color="#409eff"
            @select="handleMenuSelect"
          >
            <el-menu-item index="profile">
              <el-icon><User /></el-icon>
              <span>基本信息</span>
            </el-menu-item>
            <el-menu-item index="password">
              <el-icon><Lock /></el-icon>
              <span>修改密码</span>
            </el-menu-item>
            <el-menu-item index="emergency">
              <el-icon><Phone /></el-icon>
              <span>紧急联系人</span>
            </el-menu-item>
          </el-menu>
        </el-card>
      </el-col>
      
      <el-col :span="18">
        <el-card v-if="activeMenu === 'profile'" class="card-container">
          <template #header>
            <span style="font-weight: 600">基本信息</span>
          </template>
          
          <el-form
            ref="profileFormRef"
            :model="profileForm"
            :rules="profileRules"
            label-width="100px"
            style="max-width: 500px"
          >
            <el-form-item label="真实姓名" prop="realName">
              <el-input v-model="profileForm.realName" placeholder="请输入真实姓名" />
            </el-form-item>
            
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="profileForm.phone" placeholder="请输入手机号" maxlength="11" />
            </el-form-item>
            
            <el-form-item label="性别" prop="gender">
              <el-radio-group v-model="profileForm.gender">
                <el-radio value="male">男</el-radio>
                <el-radio value="female">女</el-radio>
              </el-radio-group>
            </el-form-item>
            
            <el-form-item label="生日">
              <el-date-picker
                v-model="profileForm.birthday"
                type="date"
                placeholder="选择生日"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
            
            <el-form-item label="地址">
              <el-input
                v-model="profileForm.address"
                type="textarea"
                :rows="2"
                placeholder="请输入详细地址"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="profileLoading" @click="handleUpdateProfile">
                保存修改
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
        
        <el-card v-else-if="activeMenu === 'password'" class="card-container">
          <template #header>
            <span style="font-weight: 600">修改密码</span>
          </template>
          
          <el-form
            ref="passwordFormRef"
            :model="passwordForm"
            :rules="passwordRules"
            label-width="120px"
            style="max-width: 450px"
          >
            <el-form-item label="原密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入原密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码（至少6位）"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="确认新密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="passwordLoading" @click="handleUpdatePassword">
                修改密码
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
        
        <el-card v-else-if="activeMenu === 'emergency'" class="card-container">
          <template #header>
            <span style="font-weight: 600">紧急联系人</span>
          </template>
          
          <el-form
            ref="emergencyFormRef"
            :model="emergencyForm"
            label-width="100px"
            style="max-width: 400px"
          >
            <el-form-item label="联系人姓名">
              <el-input v-model="emergencyForm.name" placeholder="请输入紧急联系人姓名" />
            </el-form-item>
            
            <el-form-item label="联系电话">
              <el-input
                v-model="emergencyForm.phone"
                placeholder="请输入联系电话"
                maxlength="11"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" :loading="emergencyLoading" @click="handleUpdateEmergency">
                保存
              </el-button>
            </el-form-item>
          </el-form>
          
          <el-alert
            title="温馨提示"
            type="info"
            :closable="false"
            style="margin-top: 20px"
          >
            <p>设置紧急联系人后，当您需要帮助时，工作人员可以快速联系到您的家人。</p>
          </el-alert>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import userApi from '@/api/user'

const userStore = useUserStore()

const activeMenu = ref('profile')
const profileLoading = ref(false)
const passwordLoading = ref(false)
const emergencyLoading = ref(false)
const profileFormRef = ref(null)
const passwordFormRef = ref(null)
const emergencyFormRef = ref(null)

const profileForm = reactive({
  realName: '',
  phone: '',
  gender: 'male',
  birthday: '',
  address: ''
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const emergencyForm = reactive({
  name: '',
  phone: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const profileRules = {
  realName: [
    { required: true, message: '请输入真实姓名', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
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
  ]
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const handleMenuSelect = (index) => {
  activeMenu.value = index
}

const loadUserInfo = () => {
  if (userStore.userInfo) {
    profileForm.realName = userStore.userInfo.realName || ''
    profileForm.phone = userStore.userInfo.phone || ''
    profileForm.gender = userStore.userInfo.gender || 'male'
    profileForm.birthday = userStore.userInfo.birthday || ''
    profileForm.address = userStore.userInfo.address || ''
    
    if (userStore.userInfo.emergencyContact) {
      emergencyForm.name = userStore.userInfo.emergencyContact.name || ''
      emergencyForm.phone = userStore.userInfo.emergencyContact.phone || ''
    }
  }
}

const handleUpdateProfile = async () => {
  if (!profileFormRef.value) return
  
  await profileFormRef.value.validate(async (valid) => {
    if (valid) {
      profileLoading.value = true
      try {
        const response = await userStore.updateProfile(profileForm)
        if (response.success) {
          ElMessage.success('保存成功')
        } else {
          ElMessage.error(response.message || '保存失败')
        }
      } catch (error) {
        console.error('更新个人信息失败:', error)
      } finally {
        profileLoading.value = false
      }
    }
  })
}

const handleUpdatePassword = async () => {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (valid) {
      passwordLoading.value = true
      try {
        const response = await userApi.updatePassword({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
        if (response.success) {
          ElMessage.success('密码修改成功')
          passwordForm.oldPassword = ''
          passwordForm.newPassword = ''
          passwordForm.confirmPassword = ''
        } else {
          ElMessage.error(response.message || '修改失败')
        }
      } catch (error) {
        console.error('修改密码失败:', error)
      } finally {
        passwordLoading.value = false
      }
    }
  })
}

const handleUpdateEmergency = async () => {
  emergencyLoading.value = true
  try {
    const response = await userStore.updateProfile({
      emergencyContact: {
        name: emergencyForm.name,
        phone: emergencyForm.phone
      }
    })
    if (response.success) {
      ElMessage.success('保存成功')
    } else {
      ElMessage.error(response.message || '保存失败')
    }
  } catch (error) {
    console.error('更新紧急联系人失败:', error)
  } finally {
    emergencyLoading.value = false
  }
}

onMounted(() => {
  loadUserInfo()
})
</script>
