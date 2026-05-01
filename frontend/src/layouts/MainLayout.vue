<template>
  <el-container>
    <el-header>
      <div class="header-left">
        <el-icon :size="28" style="margin-right: 10px">
        <House />
        </el-icon>
        <span style="font-size: 20px; font-weight: 600">养老驿站服务平台</span>
      </div>
      
      <div class="header-right">
        <el-dropdown @command="handleCommand">
          <div class="user-avatar">
            <el-icon :size="20"><User /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                个人中心
              </el-dropdown-item>
              <el-dropdown-item divided command="logout">
                <el-icon><SwitchButton /></el-icon>
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <span style="margin-left: 10px">{{ userStore.userInfo?.realName }}</span>
      </div>
    </el-header>
    
    <el-container>
      <el-aside width="200px">
        <el-menu
          :default-active="activeMenu"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
          router
        >
          <el-menu-item index="/dashboard">
            <el-icon><House /></el-icon>
            <span>首页</span>
          </el-menu-item>
          
          <el-sub-menu index="services">
            <template #title>
              <el-icon><Service /></el-icon>
              <span>服务项目</span>
            </template>
            <el-menu-item index="/services">服务列表</el-menu-item>
          </el-sub-menu>
          
          <el-sub-menu index="orders">
            <template #title>
              <el-icon><Document /></el-icon>
              <span>预约订单</span>
            </template>
            <el-menu-item index="/orders">我的订单</el-menu-item>
          </el-sub-menu>
          
          <el-sub-menu index="health">
            <template #title>
              <el-icon><FirstAidKit /></el-icon>
              <span>健康档案</span>
            </template>
            <el-menu-item index="/health">健康概览</el-menu-item>
            <el-menu-item index="/health/records">健康记录</el-menu-item>
            <el-menu-item index="/health/reminders">健康提醒</el-menu-item>
          </el-sub-menu>
          
          <el-sub-menu index="activities">
            <template #title>
              <el-icon><Calendar /></el-icon>
              <span>活动报名</span>
            </template>
            <el-menu-item index="/activities">活动列表</el-menu-item>
            <el-menu-item index="/activities/my">我的活动</el-menu-item>
          </el-sub-menu>
          
          <el-menu-item index="/reviews">
            <el-icon><ChatDotRound /></el-icon>
            <span>评价反馈</span>
          </el-menu-item>
          
          <el-menu-item index="/profile">
            <el-icon><User /></el-icon>
            <span>个人中心</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      
      <el-main>
        <router-view />
      </el-main>
    </el-container>
    
    <el-footer>
      <p>© 2024 养老驿站服务平台 - 让养老更安心、更舒心</p>
    </el-footer>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
    }).catch(() => {})
  }
}
</script>

<style>
.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}
</style>
