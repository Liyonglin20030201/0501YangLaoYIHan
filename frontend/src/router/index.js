import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '首页', requiresAuth: true }
      },
      {
        path: 'services',
        name: 'Services',
        component: () => import('@/views/services/ServiceList.vue'),
        meta: { title: '服务项目', requiresAuth: true }
      },
      {
        path: 'services/:id',
        name: 'ServiceDetail',
        component: () => import('@/views/services/ServiceDetail.vue'),
        meta: { title: '服务详情', requiresAuth: true }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/orders/OrderList.vue'),
        meta: { title: '预约订单', requiresAuth: true }
      },
      {
        path: 'orders/:id',
        name: 'OrderDetail',
        component: () => import('@/views/orders/OrderDetail.vue'),
        meta: { title: '订单详情', requiresAuth: true }
      },
      {
        path: 'orders/create/:serviceId',
        name: 'CreateOrder',
        component: () => import('@/views/orders/CreateOrder.vue'),
        meta: { title: '预约服务', requiresAuth: true }
      },
      {
        path: 'health',
        name: 'Health',
        component: () => import('@/views/health/HealthDashboard.vue'),
        meta: { title: '健康档案', requiresAuth: true }
      },
      {
        path: 'health/records',
        name: 'HealthRecords',
        component: () => import('@/views/health/HealthRecords.vue'),
        meta: { title: '健康记录', requiresAuth: true }
      },
      {
        path: 'health/reminders',
        name: 'HealthReminders',
        component: () => import('@/views/health/HealthReminders.vue'),
        meta: { title: '健康提醒', requiresAuth: true }
      },
      {
        path: 'activities',
        name: 'Activities',
        component: () => import('@/views/activities/ActivityList.vue'),
        meta: { title: '活动报名', requiresAuth: true }
      },
      {
        path: 'activities/:id',
        name: 'ActivityDetail',
        component: () => import('@/views/activities/ActivityDetail.vue'),
        meta: { title: '活动详情', requiresAuth: true }
      },
      {
        path: 'activities/my',
        name: 'MyActivities',
        component: () => import('@/views/activities/MyActivities.vue'),
        meta: { title: '我的活动', requiresAuth: true }
      },
      {
        path: 'reviews',
        name: 'Reviews',
        component: () => import('@/views/reviews/ReviewList.vue'),
        meta: { title: '评价反馈', requiresAuth: true }
      },
      {
        path: 'reviews/create/:orderId',
        name: 'CreateReview',
        component: () => import('@/views/reviews/CreateReview.vue'),
        meta: { title: '发表评价', requiresAuth: true }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/profile/Profile.vue'),
        meta: { title: '个人中心', requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  document.title = `${to.meta.title || '养老驿站服务平台'}`
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
