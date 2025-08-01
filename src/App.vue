<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <Toast />
    <ConfirmDialog />
    
    <div v-if="!authStore.isAuthenticated">
      <router-view />
    </div>
    
    <AppLayout v-else>
      <router-view />
    </AppLayout>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import AppLayout from './components/Layout/AppLayout.vue'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'

const authStore = useAuthStore()

onMounted(async () => {
  await authStore.checkAuth()
})
</script>

<style>
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  margin: 0;
  padding: 0;
  background-color: #f9fafb;
}

#app {
  min-height: 100vh;
  background-color: #f9fafb;
}
</style>
