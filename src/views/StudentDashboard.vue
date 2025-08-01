<template>
  <div class="space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">Student Dashboard</h1>
      <p class="text-gray-600">View and take available exams</p>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-file-edit text-3xl text-blue-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Available Exams</p>
              <p class="text-2xl font-semibold text-gray-900">{{ availableExams.length }}</p>
            </div>
          </div>
        </template>
      </Card>

      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-check-circle text-3xl text-green-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Completed</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.completedExams }}</p>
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
              <p class="text-sm font-medium text-gray-500">Average Score</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.averageScore }}%</p>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Available Exams -->
    <Card>
      <template #title>Available Exams</template>
      <template #content>
        <div v-if="availableExams.length === 0" class="text-center py-8">
          <i class="pi pi-inbox text-4xl text-gray-400 mb-4"></i>
          <p class="text-gray-500">No exams available at the moment</p>
        </div>
        
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ExamCard
            v-for="exam in availableExams"
            :key="exam.id"
            :exam="exam"
            :has-attempted="hasAttempted(exam.id)"
            @take-exam="takeExam"
            @view-result="viewResult"
          />
        </div>
      </template>
    </Card>

    <!-- Recent Results -->
    <Card v-if="recentResults.length > 0">
      <template #title>Recent Results</template>
      <template #content>
        <DataTable
          :value="recentResults"
          class="p-datatable-sm"
          :rows="5"
        >
          <Column field="examTitle" header="Exam" sortable></Column>
          <Column field="score" header="Score" sortable>
            <template #body="{ data }">
              {{ data.score }} / {{ data.totalMarks }}
            </template>
          </Column>
          <Column field="percentage" header="Percentage" sortable>
            <template #body="{ data }">
              <Tag
                :value="`${data.percentage}%`"
                :severity="getScoreSeverity(data.percentage)"
              />
            </template>
          </Column>
          <Column field="submittedAt" header="Submitted" sortable>
            <template #body="{ data }">
              {{ formatDate(data.submittedAt) }}
            </template>
          </Column>
          <Column header="Actions">
            <template #body="{ data }">
              <Button
                icon="pi pi-eye"
                size="small"
                text
                v-tooltip="'View Details'"
                @click="viewDetailedResult(data.examId)"
              />
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import { useAuthStore } from '../stores/auth'
import { useApi } from '../composables/useApi'
import type { Exam, ExamResult } from '../types'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import ExamCard from '../components/Exam/ExamCard.vue'

const router = useRouter()
const examStore = useExamStore()
const authStore = useAuthStore()
const { apiCall } = useApi()

const myResults = ref<ExamResult[]>([])
const stats = ref({
  completedExams: 0,
  averageScore: 0
})

const availableExams = computed(() => {
  return examStore.exams.filter(exam => exam.status === 'published')
})

const recentResults = computed(() => {
  return myResults.value
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 5)
    .map(result => {
      const exam = examStore.exams.find(e => e.id === result.examId)
      return {
        ...result,
        examTitle: exam?.title || 'Unknown Exam'
      }
    })
})

const loadMyResults = async () => {
  try {
    const allResults: ExamResult[] = []
    
    for (const exam of examStore.exams) {
      const resultsResponse = await apiCall(`/api/exams/${exam.id}/results`)
      const myExamResults = resultsResponse.results.filter(
        (result: ExamResult) => result.studentId === authStore.user?.id
      )
      allResults.push(...myExamResults)
    }
    
    myResults.value = allResults
    
    // Calculate stats
    stats.value.completedExams = allResults.length
    stats.value.averageScore = allResults.length > 0 
      ? Math.round(allResults.reduce((sum, result) => sum + result.percentage, 0) / allResults.length)
      : 0
  } catch (error) {
    console.error('Error loading results:', error)
  }
}

const hasAttempted = (examId: number) => {
  return myResults.value.some(result => result.examId === examId)
}

const takeExam = (examId: number) => {
  router.push(`/exam/${examId}/take`)
}

const viewResult = (examId: number) => {
  router.push(`/exam/${examId}/results`)
}

const viewDetailedResult = (examId: number) => {
  router.push(`/exam/${examId}/results`)
}

const getScoreSeverity = (percentage: number) => {
  if (percentage >= 80) return 'success'
  if (percentage >= 60) return 'warning'
  return 'danger'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

onMounted(async () => {
  await examStore.fetchExams()
  await loadMyResults()
})
</script>
