import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import userApi from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const isLoggedIn = computed(() => !!token.value)

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserInfo = (info) => {
    userInfo.value = info
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  const login = async (loginForm) => {
    const response = await userApi.login(loginForm)
    if (response.success) {
      setToken(response.token)
      setUserInfo(response.user)
    }
    return response
  }

  const register = async (registerForm) => {
    const response = await userApi.register(registerForm)
    if (response.success) {
      setToken(response.token)
      setUserInfo(response.user)
    }
    return response
  }

  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  const updateProfile = async (profileData) => {
    const response = await userApi.updateProfile(profileData)
    if (response.success) {
      setUserInfo(response.user)
    }
    return response
  }

  const getProfile = async () => {
    const response = await userApi.getProfile()
    if (response.success) {
      setUserInfo(response.user)
    }
    return response
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    setToken,
    setUserInfo,
    login,
    register,
    logout,
    updateProfile,
    getProfile
  }
})
