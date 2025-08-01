<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p class="text-gray-600">Manage users, exams, and system settings</p>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-users text-3xl text-blue-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Total Users</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalUsers }}</p>
            </div>
          </div>
        </template>
      </Card>

      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-file-edit text-3xl text-green-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Total Exams</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalExams }}</p>
            </div>
          </div>
        </template>
      </Card>

      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-chart-line text-3xl text-purple-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Total Submissions</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalSubmissions }}</p>
            </div>
          </div>
        </template>
      </Card>

      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-percentage text-3xl text-orange-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Avg Score</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.averageScore }}%</p>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Main Content Tabs -->
    <TabView>
      <TabPanel header="User Management">
        <UserManagement />
      </TabPanel>

      <TabPanel header="Exams">
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold">All Exams</h3>
            <Button
              label="Create Exam"
              icon="pi pi-plus"
              @click="$router.push('/exam/create')"
            />
          </div>
          
          <DataTable
            :value="examStore.exams"
            :loading="examStore.isLoading"
            paginator
            :rows="10"
            class="p-datatable-sm"
          >
            <Column field="title" header="Title" sortable></Column>
            <Column field="status" header="Status" sortable>
              <template #body="{ data }">
                <Tag
                  :value="data.status"
                  :severity="getStatusSeverity(data.status)"
                />
              </template>
            </Column>
            <Column field="totalQuestions" header="Questions" sortable></Column>
            <Column field="totalMarks" header="Total Marks" sortable></Column>
            <Column field="createdAt" header="Created" sortable>
              <template #body="{ data }">
                {{ formatDate(data.createdAt) }}
              </template>
            </Column>
            <Column header="Actions">
              <template #body="{ data }">
                <div class="flex gap-2">
                  <Button
                    icon="pi pi-eye"
                    size="small"
                    text
                    @click="viewExamResults(data.id)"
                  />
                  <Button
                    icon="pi pi-trash"
                    size="small"
                    text
                    severity="danger"
                    @click="deleteExam(data.id)"
                  />
                </div>
              </template>
            </Column>
          </DataTable>
        </div>
      </TabPanel>

      <TabPanel header="System Settings">
        <div class="space-y-6">
          <Card>
            <template #title>System Information</template>
            <template #content>
              <div class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="font-semibold">Platform Version</label>
                    <p>v1.0.0</p>
                  </div>
                  <div>
                    <label class="font-semibold">Last Updated</label>
                    <p>{{ new Date().toLocaleDateString() }}</p>
                  </div>
                </div>
              </div>
            </template>
          </Card>
        </div>
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import { useApi } from '../composables/useApi'
import Card from 'primevue/card'
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import UserManagement from '../components/User/UserManagement.vue'

const router = useRouter()
const examStore = useExamStore()
const { apiCall } = useApi()

const stats = ref({
  totalUsers: 0,
  totalExams: 0,
  totalSubmissions: 0,
  averageScore: 0
})

const loadStats = async () => {
  try {
    // Load users stats
    const usersResponse = await apiCall('/api/users')
    stats.value.totalUsers = usersResponse.users.length

    // Load exams
    await examStore.fetchExams()
    stats.value.totalExams = examStore.exams.length

    // Calculate submissions and average score
    let totalSubmissions = 0
    let totalScore = 0
    
    for (const exam of examStore.exams) {
      const resultsResponse = await apiCall(`/api/exams/${exam.id}/results`)
      totalSubmissions += resultsResponse.results.length
      
      if (resultsResponse.results.length > 0) {
        const examAverage = resultsResponse.results.reduce((sum: number, result: any) => 
          sum + result.percentage, 0) / resultsResponse.results.length
        totalScore += examAverage
      }
    }
    
    stats.value.totalSubmissions = totalSubmissions
    stats.value.averageScore = examStore.exams.length > 0 ? 
      Math.round(totalScore / examStore.exams.length) : 0
  } catch (error) {
    console.error('Error loading stats:', error)
  }
}

const getStatusSeverity = (status: string) => {
  switch (status) {
    case 'published': return 'success'
    case 'draft': return 'warning'
    case 'completed': return 'info'
    default: return 'secondary'
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const viewExamResults = (examId: number) => {
  router.push(`/exam/${examId}/results`)
}

const deleteExam = async (examId: number) => {
  try {
    await examStore.deleteExam(examId)
  } catch (error) {
    console.error('Error deleting exam:', error)
  }
}

onMounted(() => {
  loadStats()
})
</script>
