<template>
  <aside class="w-64 bg-white shadow-sm border-r border-gray-200 min-h-screen">
    <nav class="p-4">
      <ul class="space-y-2">
        <li v-for="item in navigationItems" :key="item.label">
          <router-link
            :to="item.to"
            class="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            :class="{ 'bg-primary-50 text-primary-700 border-r-2 border-primary-500': $route.path === item.to }"
          >
            <i :class="item.icon"></i>
            <span>{{ item.label }}</span>
          </router-link>
        </li>
      </ul>
    </nav>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

const navigationItems = computed(() => {
  const userRole = authStore.user?.role
  
  const commonItems = []
  
  if (userRole === 'admin') {
    return [
      { label: 'Dashboard', icon: 'pi pi-home', to: '/admin' },
      { label: 'User Management', icon: 'pi pi-users', to: '/admin' },
      { label: 'All Exams', icon: 'pi pi-file-edit', to: '/admin' },
      { label: 'Create Exam', icon: 'pi pi-plus', to: '/exam/create' },
      { label: 'System Settings', icon: 'pi pi-cog', to: '/admin' }
    ]
  } else if (userRole === 'teacher') {
    return [
      { label: 'Dashboard', icon: 'pi pi-home', to: '/teacher' },
      { label: 'My Exams', icon: 'pi pi-file-edit', to: '/teacher' },
      { label: 'Create Exam', icon: 'pi pi-plus', to: '/exam/create' },
      { label: 'Results', icon: 'pi pi-chart-bar', to: '/teacher' }
    ]
  } else if (userRole === 'student') {
    return [
      { label: 'Dashboard', icon: 'pi pi-home', to: '/student' },
      { label: 'Available Exams', icon: 'pi pi-file-edit', to: '/student' },
      { label: 'My Results', icon: 'pi pi-chart-line', to: '/student' }
    ]
  }
  
  return []
})
</script>
