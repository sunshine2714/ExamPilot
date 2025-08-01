<template>
  <div class="min-h-screen flex">
    <!-- Left side - Login form -->
    <div class="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-20 xl:px-24">
      <div class="mx-auto w-full max-w-sm lg:w-96">
        <div>
          <h2 class="mt-6 text-3xl font-extrabold text-gray-900">
            Sign in to your account
          </h2>
          <p class="mt-2 text-sm text-gray-600">
            Or
            <button
              @click="showRegister = !showRegister"
              class="font-medium text-primary-600 hover:text-primary-500"
            >
              create a new account
            </button>
          </p>
        </div>

        <div class="mt-8">
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Login Form -->
            <div v-if="!showRegister">
              <div>
                <label for="username" class="block text-sm font-medium text-gray-700">
                  Username
                </label>
                <div class="mt-1">
                  <InputText
                    id="username"
                    v-model="loginForm.username"
                    type="text"
                    required
                    class="w-full"
                    placeholder="Enter your username"
                  />
                </div>
              </div>

              <div>
                <label for="password" class="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <div class="mt-1">
                  <Password
                    id="password"
                    v-model="loginForm.password"
                    :feedback="false"
                    toggle-mask
                    required
                    class="w-full"
                    placeholder="Enter your password"
                  />
                </div>
              </div>
            </div>

            <!-- Register Form -->
            <div v-else class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label for="firstName" class="block text-sm font-medium text-gray-700">
                    First Name
                  </label>
                  <InputText
                    id="firstName"
                    v-model="registerForm.firstName"
                    required
                    class="w-full"
                    placeholder="First name"
                  />
                </div>
                <div>
                  <label for="lastName" class="block text-sm font-medium text-gray-700">
                    Last Name
                  </label>
                  <InputText
                    id="lastName"
                    v-model="registerForm.lastName"
                    required
                    class="w-full"
                    placeholder="Last name"
                  />
                </div>
              </div>

              <div>
                <label for="email" class="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <InputText
                  id="email"
                  v-model="registerForm.email"
                  type="email"
                  required
                  class="w-full"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label for="username" class="block text-sm font-medium text-gray-700">
                  Username
                </label>
                <InputText
                  id="username"
                  v-model="registerForm.username"
                  required
                  class="w-full"
                  placeholder="Choose a username"
                />
              </div>

              <div>
                <label for="password" class="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <Password
                  id="password"
                  v-model="registerForm.password"
                  toggle-mask
                  required
                  class="w-full"
                  placeholder="Choose a password"
                />
              </div>

              <div>
                <label for="role" class="block text-sm font-medium text-gray-700">
                  Role
                </label>
                <Dropdown
                  id="role"
                  v-model="registerForm.role"
                  :options="roleOptions"
                  option-label="label"
                  option-value="value"
                  placeholder="Select your role"
                  class="w-full"
                  required
                />
              </div>
            </div>

            <div>
              <Button
                type="submit"
                :loading="authStore.isLoading"
                class="w-full"
                label="Sign in"
                :label="showRegister ? 'Create Account' : 'Sign in'"
              />
            </div>

            <!-- Demo accounts info -->
            <div class="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 class="text-sm font-medium text-blue-800 mb-2">Demo Accounts:</h3>
              <div class="text-xs text-blue-700 space-y-1">
                <p><strong>Admin:</strong> admin / admin123</p>
                <p><strong>Teacher:</strong> teacher / teacher123</p>
                <p><strong>Student:</strong> student / student123</p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Right side - Hero section -->
    <div class="hidden lg:block relative flex-1">
      <div class="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800">
        <div class="absolute inset-0 bg-black opacity-20"></div>
      </div>
      <div class="relative h-full flex items-center justify-center p-12">
        <div class="text-center text-white">
          <h1 class="text-4xl font-bold mb-6">
            Online Exam Platform
          </h1>
          <p class="text-xl mb-8 opacity-90">
            Streamline your examination process with our comprehensive platform
          </p>
          <div class="grid grid-cols-1 gap-6 max-w-md mx-auto">
            <div class="flex items-center space-x-3">
              <i class="pi pi-check-circle text-2xl"></i>
              <span>Create and manage exams</span>
            </div>
            <div class="flex items-center space-x-3">
              <i class="pi pi-users text-2xl"></i>
              <span>Role-based access control</span>
            </div>
            <div class="flex items-center space-x-3">
              <i class="pi pi-chart-bar text-2xl"></i>
              <span>Real-time results and analytics</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import type { LoginCredentials, RegisterData } from '../types'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'

const router = useRouter()
const authStore = useAuthStore()

const showRegister = ref(false)

const loginForm = reactive<LoginCredentials>({
  username: '',
  password: ''
})

const registerForm = reactive<RegisterData>({
  username: '',
  email: '',
  password: '',
  role: 'student',
  firstName: '',
  lastName: ''
})

const roleOptions = [
  { label: 'Student', value: 'student' },
  { label: 'Teacher', value: 'teacher' },
  { label: 'Admin', value: 'admin' }
]

const handleSubmit = async () => {
  try {
    if (showRegister.value) {
      await authStore.register(registerForm)
    } else {
      await authStore.login(loginForm)
    }
    router.push('/')
  } catch (error) {
    console.error('Authentication error:', error)
  }
}
</script>
