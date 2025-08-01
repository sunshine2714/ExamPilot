<template>
  <div class="max-w-6xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Exam Results</h1>
        <p v-if="exam" class="text-gray-600">{{ exam.title }}</p>
      </div>
      <Button
        label="Back to Dashboard"
        icon="pi pi-arrow-left"
        text
        @click="goBack"
      />
    </div>

    <!-- Student View - Own Result -->
    <div v-if="isStudent && myResult">
      <Card class="shadow-sm">
        <template #content>
          <div class="text-center py-8">
            <div class="mb-6">
              <div class="text-6xl font-bold mb-2" :class="getScoreColorClass(myResult.percentage)">
                {{ myResult.percentage }}%
              </div>
              <p class="text-xl text-gray-600">
                {{ myResult.score }} out of {{ myResult.totalMarks }} marks
              </p>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-md mx-auto">
              <div>
                <p class="text-sm text-gray-500">Total Questions</p>
                <p class="text-2xl font-semibold">{{ exam?.totalQuestions }}</p>
              </div>
              <div>
                <p class="text-sm text-gray-500">Correct Answers</p>
                <p class="text-2xl font-semibold text-green-600">
                  {{ myResult.detailedResults?.filter(r => r.isCorrect).length || 0 }}
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-500">Wrong Answers</p>
                <p class="text-2xl font-semibold text-red-600">
                  {{ myResult.detailedResults?.filter(r => !r.isCorrect).length || 0 }}
                </p>
              </div>
            </div>

            <div class="mt-6">
              <p class="text-sm text-gray-500">Submitted on</p>
              <p class="text-lg">{{ formatDate(myResult.submittedAt) }}</p>
            </div>
          </div>
        </template>
      </Card>

      <!-- Detailed Results -->
      <Card v-if="myResult.detailedResults">
        <template #title>Detailed Results</template>
        <template #content>
          <div class="space-y-6">
            <div
              v-for="(result, index) in myResult.detailedResults"
              :key="result.questionId"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-start justify-between mb-3">
                <h4 class="font-medium">Question {{ index + 1 }}</h4>
                <Tag
                  :value="result.isCorrect ? 'Correct' : 'Wrong'"
                  :severity="result.isCorrect ? 'success' : 'danger'"
                />
              </div>

              <div class="space-y-3">
                <p class="text-gray-900">{{ result.question }}</p>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p class="font-medium text-gray-700">Your Answer:</p>
                    <p :class="result.isCorrect ? 'text-green-600' : 'text-red-600'">
                      {{ result.studentAnswer || 'Not answered' }}
                    </p>
                  </div>
                  <div>
                    <p class="font-medium text-gray-700">Correct Answer:</p>
                    <p class="text-green-600">{{ result.correctAnswer }}</p>
                  </div>
                </div>

                <div class="text-sm text-gray-600">
                  Marks: {{ result.earnedMarks }} / {{ result.marks }}
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Teacher/Admin View - All Results -->
    <div v-else-if="!isStudent">
      <Card>
        <template #title>
          <div class="flex items-center justify-between">
            <span>Student Results</span>
            <div class="text-sm text-gray-600">
              {{ results.length }} student(s) attempted
            </div>
          </div>
        </template>
        <template #content>
          <div v-if="results.length === 0" class="text-center py-8">
            <i class="pi pi-inbox text-4xl text-gray-400 mb-4"></i>
            <p class="text-gray-500">No submissions yet</p>
          </div>

          <DataTable
            v-else
            :value="results"
            paginator
            :rows="10"
            class="p-datatable-sm"
            sortMode="multiple"
          >
            <Column field="student.firstName" header="Student" sortable>
              <template #body="{ data }">
                <div v-if="data.student">
                  <p class="font-medium">
                    {{ data.student.firstName }} {{ data.student.lastName }}
                  </p>
                  <p class="text-sm text-gray-500">{{ data.student.email }}</p>
                </div>
              </template>
            </Column>
            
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
                  @click="viewStudentResult(data)"
                />
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <!-- Statistics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card class="shadow-sm">
          <template #content>
            <div class="text-center">
              <div class="text-2xl font-bold text-blue-600">{{ stats.totalSubmissions }}</div>
              <p class="text-sm text-gray-600">Total Submissions</p>
            </div>
          </template>
        </Card>

        <Card class="shadow-sm">
          <template #content>
            <div class="text-center">
              <div class="text-2xl font-bold text-green-600">{{ stats.averageScore }}%</div>
              <p class="text-sm text-gray-600">Average Score</p>
            </div>
          </template>
        </Card>

        <Card class="shadow-sm">
          <template #content>
            <div class="text-center">
              <div class="text-2xl font-bold text-purple-600">{{ stats.highestScore }}%</div>
              <p class="text-sm text-gray-600">Highest Score</p>
            </div>
          </template>
        </Card>

        <Card class="shadow-sm">
          <template #content>
            <div class="text-center">
              <div class="text-2xl font-bold text-orange-600">{{ stats.passRate }}%</div>
              <p class="text-sm text-gray-600">Pass Rate (≥60%)</p>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- Student Result Detail Dialog -->
    <Dialog
      v-model:visible="showStudentResultDialog"
      :style="{ width: '800px' }"
      header="Student Result Details"
      modal
    >
      <div v-if="selectedResult" class="space-y-4">
        <div class="text-center py-4 border-b">
          <h3 class="text-xl font-bold">
            {{ selectedResult.student?.firstName }} {{ selectedResult.student?.lastName }}
          </h3>
          <p class="text-gray-600">{{ selectedResult.student?.email }}</p>
          <div class="mt-2">
            <Tag
              :value="`${selectedResult.percentage}%`"
              :severity="getScoreSeverity(selectedResult.percentage)"
              class="text-lg px-3 py-1"
            />
          </div>
        </div>

        <div v-if="selectedResult.detailedResults" class="max-h-96 overflow-y-auto space-y-4">
          <div
            v-for="(result, index) in selectedResult.detailedResults"
            :key="result.questionId"
            class="border border-gray-200 rounded p-3"
          >
            <div class="flex items-center justify-between mb-2">
              <span class="font-medium">Q{{ index + 1 }}</span>
              <Tag
                :value="result.isCorrect ? 'Correct' : 'Wrong'"
                :severity="result.isCorrect ? 'success' : 'danger'"
                size="small"
              />
            </div>
            <p class="text-sm text-gray-900 mb-2">{{ result.question }}</p>
            <div class="text-xs space-y-1">
              <p>
                <span class="font-medium">Student:</span>
                <span :class="result.isCorrect ? 'text-green-600' : 'text-red-600'">
                  {{ result.studentAnswer || 'Not answered' }}
                </span>
              </p>
              <p>
                <span class="font-medium">Correct:</span>
                <span class="text-green-600">{{ result.correctAnswer }}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import { useAuthStore } from '../stores/auth'
import type { ExamResult } from '../types'
import Card from 'primevue/card'
import Button from 'primevue/button'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'

const route = useRoute()
const router = useRouter()
const examStore = useExamStore()
const authStore = useAuthStore()

const results = ref<ExamResult[]>([])
const selectedResult = ref<ExamResult | null>(null)
const showStudentResultDialog = ref(false)

const exam = computed(() => examStore.currentExam)
const isStudent = computed(() => authStore.user?.role === 'student')

const myResult = computed(() => {
  if (!isStudent.value) return null
  return results.value.find(r => r.studentId === authStore.user?.id)
})

const stats = computed(() => {
  if (results.value.length === 0) {
    return {
      totalSubmissions: 0,
      averageScore: 0,
      highestScore: 0,
      passRate: 0
    }
  }

  const totalSubmissions = results.value.length
  const averageScore = Math.round(
    results.value.reduce((sum, r) => sum + r.percentage, 0) / totalSubmissions
  )
  const highestScore = Math.max(...results.value.map(r => r.percentage))
  const passCount = results.value.filter(r => r.percentage >= 60).length
  const passRate = Math.round((passCount / totalSubmissions) * 100)

  return {
    totalSubmissions,
    averageScore,
    highestScore,
    passRate
  }
})

const getScoreColorClass = (percentage: number) => {
  if (percentage >= 80) return 'text-green-600'
  if (percentage >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

const getScoreSeverity = (percentage: number) => {
  if (percentage >= 80) return 'success'
  if (percentage >= 60) return 'warning'
  return 'danger'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString()
}

const viewStudentResult = (result: ExamResult) => {
  selectedResult.value = result
  showStudentResultDialog.value = true
}

const goBack = () => {
  if (authStore.user?.role === 'admin') {
    router.push('/admin')
  } else if (authStore.user?.role === 'teacher') {
    router.push('/teacher')
  } else {
    router.push('/student')
  }
}

onMounted(async () => {
  const examId = parseInt(route.params.id as string)
  
  try {
    await examStore.fetchExam(examId)
    results.value = await examStore.fetchExamResults(examId)
  } catch (error) {
    console.error('Error loading exam results:', error)
    goBack()
  }
})
</script>
