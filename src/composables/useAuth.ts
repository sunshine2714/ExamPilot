import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../types'

export function useAuth() {
  const authStore = useAuthStore()

  const hasRole = (role: UserRole | UserRole[]) => {
    if (!authStore.user) return false
    
    if (Array.isArray(role)) {
      return role.includes(authStore.user.role)
    }
    
    return authStore.user.role === role
  }

  const canManageExams = computed(() => {
    return hasRole(['admin', 'teacher'])
  })

  const canManageUsers = computed(() => {
    return hasRole('admin')
  })

  const canTakeExams = computed(() => {
    return hasRole('student')
  })

  const userDisplayName = computed(() => {
    if (!authStore.user) return ''
    return `${authStore.user.firstName} ${authStore.user.lastName}`
  })

  return {
    user: computed(() => authStore.user),
    isAuthenticated: computed(() => authStore.isAuthenticated),
    isLoading: computed(() => authStore.isLoading),
    hasRole,
    canManageExams,
    canManageUsers,
    canTakeExams,
    userDisplayName,
    login: authStore.login,
    register: authStore.register,
    logout: authStore.logout
  }
}
