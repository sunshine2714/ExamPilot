<template>
  <header class="bg-white shadow-sm border-b border-gray-200">
    <div class="px-6 py-4">
      <div class="flex items-center justify-between">
        <!-- Logo and brand -->
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <i class="pi pi-graduation-cap text-2xl text-primary-600"></i>
            <h1 class="text-xl font-bold text-gray-900">ExamPlatform</h1>
          </div>
        </div>

        <!-- User menu -->
        <div class="flex items-center space-x-4">
          <div class="text-right">
            <p class="text-sm font-medium text-gray-900">{{ userDisplayName }}</p>
            <p class="text-xs text-gray-500 capitalize">{{ authStore.user?.role }}</p>
          </div>
          
          <Menu ref="userMenu" :model="menuItems" :popup="true">
            <template #item="{ item }">
              <div class="flex items-center space-x-2 px-3 py-2">
                <i :class="item.icon"></i>
                <span>{{ item.label }}</span>
              </div>
            </template>
          </Menu>
          
          <Button
            icon="pi pi-user"
            text
            rounded
            @click="toggleUserMenu"
          />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import Button from 'primevue/button'
import Menu from 'primevue/menu'

const router = useRouter()
const authStore = useAuthStore()
const userMenu = ref()

const userDisplayName = computed(() => {
  if (!authStore.user) return ''
  return `${authStore.user.firstName} ${authStore.user.lastName}`
})

const menuItems = [
  {
    label: 'Profile',
    icon: 'pi pi-user',
    command: () => {
      // Navigate to profile page (not implemented in this MVP)
      console.log('Navigate to profile')
    }
  },
  {
    label: 'Settings',
    icon: 'pi pi-cog',
    command: () => {
      // Navigate to settings page (not implemented in this MVP)
      console.log('Navigate to settings')
    }
  },
  {
    separator: true
  },
  {
    label: 'Logout',
    icon: 'pi pi-sign-out',
    command: async () => {
      await authStore.logout()
      router.push('/login')
    }
  }
]

const toggleUserMenu = (event: Event) => {
  userMenu.value.toggle(event)
}
</script>
