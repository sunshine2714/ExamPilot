import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginCredentials, RegisterData } from '../types'
import { useApi } from '../composables/useApi'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const isInitialized = ref(false)
  const { apiCall } = useApi()

  const isAuthenticated = computed(() => !!user.value)

  const login = async (credentials: LoginCredentials) => {
    isLoading.value = true
    try {
      const response = await apiCall('/api/auth/login', {
        method: 'POST',
        body: credentials
      })
      user.value = response.user
      return response
    } finally {
      isLoading.value = false
    }
  }

  const register = async (userData: RegisterData) => {
    isLoading.value = true
    try {
      const response = await apiCall('/api/auth/register', {
        method: 'POST',
        body: userData
      })
      user.value = response.user
      return response
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    try {
      await apiCall('/api/auth/logout', { method: 'POST' })
    } finally {
      user.value = null
    }
  }

  const checkAuth = async () => {
    if (isInitialized.value) return
    
    try {
      const response = await apiCall('/api/auth/me')
      user.value = response.user
    } catch (error) {
      user.value = null
    } finally {
      isInitialized.value = true
    }
  }

  return {
    user,
    isLoading,
    isInitialized,
    isAuthenticated,
    login,
    register,
    logout,
    checkAuth
  }
})
