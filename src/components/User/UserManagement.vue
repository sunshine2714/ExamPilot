<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h3 class="text-lg font-semibold text-gray-900">User Management</h3>
        <p class="text-sm text-gray-600">Manage system users and their roles</p>
      </div>
      <Button
        label="Add User"
        icon="pi pi-plus"
        @click="showAddUserDialog = true"
      />
    </div>

    <!-- Users Table -->
    <Card>
      <template #content>
        <DataTable
          :value="users"
          :loading="isLoading"
          paginator
          :rows="10"
          :globalFilterFields="['firstName', 'lastName', 'email', 'username', 'role']"
          class="p-datatable-sm"
        >
          <template #header>
            <div class="flex justify-between items-center">
              <h4 class="text-lg font-medium">All Users</h4>
              <div class="flex items-center space-x-2">
                <span class="p-input-icon-left">
                  <i class="pi pi-search" />
                  <InputText
                    v-model="globalFilter"
                    placeholder="Search users..."
                    class="text-sm"
                  />
                </span>
              </div>
            </div>
          </template>

          <Column field="firstName" header="Name" sortable>
            <template #body="{ data }">
              <div class="flex items-center space-x-3">
                <Avatar
                  :label="getInitials(data.firstName, data.lastName)"
                  class="bg-primary-100 text-primary-700"
                  size="normal"
                />
                <div>
                  <p class="font-medium text-gray-900">
                    {{ data.firstName }} {{ data.lastName }}
                  </p>
                  <p class="text-sm text-gray-500">{{ data.email }}</p>
                </div>
              </div>
            </template>
          </Column>

          <Column field="username" header="Username" sortable>
            <template #body="{ data }">
              <code class="bg-gray-100 px-2 py-1 rounded text-sm">{{ data.username }}</code>
            </template>
          </Column>

          <Column field="role" header="Role" sortable>
            <template #body="{ data }">
              <Tag
                :value="data.role"
                :severity="getRoleSeverity(data.role)"
                class="capitalize"
              />
            </template>
          </Column>

          <Column field="createdAt" header="Created" sortable>
            <template #body="{ data }">
              <div class="text-sm">
                <p>{{ formatDate(data.createdAt) }}</p>
                <p class="text-gray-500">{{ formatTimeAgo(data.createdAt) }}</p>
              </div>
            </template>
          </Column>

          <Column header="Actions" :exportable="false">
            <template #body="{ data }">
              <div class="flex space-x-1">
                <Button
                  icon="pi pi-eye"
                  size="small"
                  text
                  rounded
                  v-tooltip="'View Details'"
                  @click="viewUser(data)"
                />
                <Button
                  icon="pi pi-pencil"
                  size="small"
                  text
                  rounded
                  v-tooltip="'Edit User'"
                  @click="editUser(data)"
                />
                <Button
                  icon="pi pi-trash"
                  size="small"
                  text
                  rounded
                  severity="danger"
                  v-tooltip="'Delete User'"
                  @click="confirmDeleteUser(data)"
                  :disabled="data.id === authStore.user?.id"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- Add/Edit User Dialog -->
    <Dialog
      v-model:visible="showUserDialog"
      :style="{ width: '500px' }"
      :header="editingUser ? 'Edit User' : 'Add New User'"
      modal
    >
      <form @submit.prevent="saveUser" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
            <InputText
              v-model="userForm.firstName"
              class="w-full"
              placeholder="First name"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
            <InputText
              v-model="userForm.lastName"
              class="w-full"
              placeholder="Last name"
              required
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <InputText
            v-model="userForm.email"
            type="email"
            class="w-full"
            placeholder="user@example.com"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Username *</label>
          <InputText
            v-model="userForm.username"
            class="w-full"
            placeholder="username"
            required
          />
        </div>

        <div v-if="!editingUser">
          <label class="block text-sm font-medium text-gray-700 mb-1">Password *</label>
          <Password
            v-model="userForm.password"
            class="w-full"
            placeholder="Password"
            :feedback="false"
            toggle-mask
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Role *</label>
          <Dropdown
            v-model="userForm.role"
            :options="roleOptions"
            option-label="label"
            option-value="value"
            class="w-full"
            placeholder="Select role"
            required
          />
        </div>
      </form>

      <template #footer>
        <Button
          label="Cancel"
          text
          @click="closeUserDialog"
        />
        <Button
          :label="editingUser ? 'Update User' : 'Create User'"
          :loading="isSaving"
          @click="saveUser"
        />
      </template>
    </Dialog>

    <!-- User Details Dialog -->
    <Dialog
      v-model:visible="showUserDetailsDialog"
      :style="{ width: '600px' }"
      header="User Details"
      modal
    >
      <div v-if="selectedUser" class="space-y-4">
        <div class="flex items-center space-x-4 pb-4 border-b">
          <Avatar
            :label="getInitials(selectedUser.firstName, selectedUser.lastName)"
            size="xlarge"
            class="bg-primary-100 text-primary-700"
          />
          <div>
            <h3 class="text-xl font-semibold">
              {{ selectedUser.firstName }} {{ selectedUser.lastName }}
            </h3>
            <p class="text-gray-600">{{ selectedUser.email }}</p>
            <Tag
              :value="selectedUser.role"
              :severity="getRoleSeverity(selectedUser.role)"
              class="capitalize mt-1"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="text-sm font-medium text-gray-700">Username</label>
            <p class="text-gray-900">{{ selectedUser.username }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-700">User ID</label>
            <p class="text-gray-900">#{{ selectedUser.id }}</p>
          </div>
          <div>
            <label class="text-sm font-medium text-gray-700">Created</label>
            <p class="text-gray-900">{{ formatDate(selectedUser.createdAt) }}</p>
          </div>
          <div v-if="selectedUser.updatedAt">
            <label class="text-sm font-medium text-gray-700">Last Updated</label>
            <p class="text-gray-900">{{ formatDate(selectedUser.updatedAt) }}</p>
          </div>
        </div>

        <!-- User Stats -->
        <div v-if="userStats" class="pt-4 border-t">
          <h4 class="font-medium mb-3">Statistics</h4>
          <div class="grid grid-cols-3 gap-4 text-center">
            <div v-if="selectedUser.role === 'student'">
              <div class="text-2xl font-bold text-blue-600">{{ userStats.totalExamsAttempted || 0 }}</div>
              <div class="text-sm text-gray-600">Exams Attempted</div>
            </div>
            <div v-if="selectedUser.role === 'student'">
              <div class="text-2xl font-bold text-green-600">{{ Math.round(userStats.averageScore || 0) }}%</div>
              <div class="text-sm text-gray-600">Average Score</div>
            </div>
            <div v-if="selectedUser.role === 'teacher'">
              <div class="text-2xl font-bold text-purple-600">{{ userStats.totalExamsCreated || 0 }}</div>
              <div class="text-sm text-gray-600">Exams Created</div>
            </div>
          </div>
        </div>
      </div>
    </Dialog>

    <!-- Delete Confirmation Dialog -->
    <Dialog
      v-model:visible="showDeleteDialog"
      :style="{ width: '400px' }"
      header="Confirm Delete"
      modal
    >
      <div class="space-y-4">
        <div class="flex items-center space-x-3">
          <i class="pi pi-exclamation-triangle text-2xl text-orange-500"></i>
          <div>
            <p class="font-medium">Delete User Account</p>
            <p class="text-sm text-gray-600">This action cannot be undone.</p>
          </div>
        </div>
        
        <div v-if="userToDelete" class="bg-gray-50 p-3 rounded">
          <p class="text-sm">
            <strong>{{ userToDelete.firstName }} {{ userToDelete.lastName }}</strong>
            <br>
            {{ userToDelete.email }}
          </p>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          text
          @click="showDeleteDialog = false"
        />
        <Button
          label="Delete User"
          severity="danger"
          :loading="isDeleting"
          @click="deleteUser"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { useApi } from '../../composables/useApi'
import type { User, RegisterData } from '../../types'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Dropdown from 'primevue/dropdown'
import Dialog from 'primevue/dialog'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'

const authStore = useAuthStore()
const { apiCall } = useApi()

const users = ref<User[]>([])
const isLoading = ref(false)
const isSaving = ref(false)
const isDeleting = ref(false)
const globalFilter = ref('')

const showAddUserDialog = ref(false)
const showUserDetailsDialog = ref(false)
const showDeleteDialog = ref(false)

const editingUser = ref<User | null>(null)
const selectedUser = ref<User | null>(null)
const userToDelete = ref<User | null>(null)
const userStats = ref<any>(null)

const userForm = reactive<RegisterData>({
  firstName: '',
  lastName: '',
  email: '',
  username: '',
  password: '',
  role: 'student'
})

const roleOptions = [
  { label: 'Student', value: 'student' },
  { label: 'Teacher', value: 'teacher' },
  { label: 'Admin', value: 'admin' }
]

const showUserDialog = computed({
  get: () => showAddUserDialog.value || !!editingUser.value,
  set: (value) => {
    if (!value) {
      showAddUserDialog.value = false
      editingUser.value = null
    }
  }
})

const loadUsers = async () => {
  isLoading.value = true
  try {
    const response = await apiCall('/api/users')
    users.value = response.users
  } catch (error) {
    console.error('Error loading users:', error)
  } finally {
    isLoading.value = false
  }
}

const getRoleSeverity = (role: string) => {
  switch (role) {
    case 'admin': return 'danger'
    case 'teacher': return 'info'
    case 'student': return 'success'
    default: return 'secondary'
  }
}

const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffTime = Math.abs(now.getTime() - date.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 30) return `${diffDays} days ago`
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`
  return `${Math.floor(diffDays / 365)} years ago`
}

const viewUser = async (user: User) => {
  selectedUser.value = user
  showUserDetailsDialog.value = true
  
  // Load user stats
  try {
    const response = await apiCall(`/api/users/${user.id}/stats`)
    userStats.value = response.stats
  } catch (error) {
    console.error('Error loading user stats:', error)
    userStats.value = null
  }
}

const editUser = (user: User) => {
  editingUser.value = user
  Object.assign(userForm, {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    username: user.username,
    role: user.role,
    password: ''
  })
}

const confirmDeleteUser = (user: User) => {
  userToDelete.value = user
  showDeleteDialog.value = true
}

const closeUserDialog = () => {
  showUserDialog.value = false
  editingUser.value = null
  Object.assign(userForm, {
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    role: 'student'
  })
}

const saveUser = async () => {
  isSaving.value = true
  try {
    if (editingUser.value) {
      // Update user
      const updateData = {
        firstName: userForm.firstName,
        lastName: userForm.lastName,
        email: userForm.email,
        role: userForm.role
      }
      
      await apiCall(`/api/users/${editingUser.value.id}`, {
        method: 'PUT',
        body: updateData
      })
      
      // Update local user list
      const index = users.value.findIndex(u => u.id === editingUser.value!.id)
      if (index !== -1) {
        users.value[index] = { ...users.value[index], ...updateData }
      }
    } else {
      // Create new user
      const response = await apiCall('/api/auth/register', {
        method: 'POST',
        body: userForm
      })
      
      users.value.push(response.user)
    }
    
    closeUserDialog()
    await loadUsers() // Refresh the list
  } catch (error) {
    console.error('Error saving user:', error)
  } finally {
    isSaving.value = false
  }
}

const deleteUser = async () => {
  if (!userToDelete.value) return
  
  isDeleting.value = true
  try {
    await apiCall(`/api/users/${userToDelete.value.id}`, {
      method: 'DELETE'
    })
    
    users.value = users.value.filter(u => u.id !== userToDelete.value!.id)
    showDeleteDialog.value = false
    userToDelete.value = null
  } catch (error) {
    console.error('Error deleting user:', error)
  } finally {
    isDeleting.value = false
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.p-datatable .p-datatable-tbody > tr > td {
  padding: 0.75rem;
}
</style>
