<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
        <p class="text-gray-600">Create and manage your exams</p>
      </div>
      <Button
        label="Create New Exam"
        icon="pi pi-plus"
        @click="$router.push('/exam/create')"
      />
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
              <p class="text-sm font-medium text-gray-500">My Exams</p>
              <p class="text-2xl font-semibold text-gray-900">{{ examStore.exams.length }}</p>
            </div>
          </div>
        </template>
      </Card>

      <Card class="shadow-sm">
        <template #content>
          <div class="flex items-center">
            <div class="flex-shrink-0">
              <i class="pi pi-users text-3xl text-green-500"></i>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Total Students</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.totalStudents }}</p>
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
              <p class="text-sm font-medium text-gray-500">Avg Score</p>
              <p class="text-2xl font-semibold text-gray-900">{{ stats.averageScore }}%</p>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Exams Table -->
    <Card>
      <template #title>My Exams</template>
      <template #content>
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
          <Column field="duration" header="Duration (min)" sortable></Column>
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
                  v-tooltip="'View Results'"
                  @click="viewResults(data.id)"
                />
                <Button
                  icon="pi pi-pencil"
                  size="small"
                  text
                  v-tooltip="'Edit Exam'"
                  @click="editExam(data)"
                />
                <Button
                  icon="pi pi-trash"
                  size="small"
                  text
                  severity="danger"
                  v-tooltip="'Delete Exam'"
                  @click="deleteExam(data.id)"
                />
              </div>
            </template>
          </Column>
        </DataTable>
      </template>
    </Card>

    <!-- Edit Exam Dialog -->
    <Dialog
      v-model:visible="showEditDialog"
      :style="{ width: '500px' }"
      header="Edit Exam"
      modal
    >
      <div v-if="editingExam" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
          <InputText
            v-model="editingExam.title"
            class="w-full"
            placeholder="Exam title"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <Textarea
            v-model="editingExam.description"
            class="w-full"
            :rows="3"
            placeholder="Exam description"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
            <InputNumber
              v-model="editingExam.duration"
              class="w-full"
              :min="1"
              :max="300"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <Dropdown
              v-model="editingExam.status"
              :options="statusOptions"
              option-label="label"
              option-value="value"
              class="w-full"
            />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
          <Calendar
            v-model="editingExam.scheduledDate"
            class="w-full"
            show-time
            date-format="yy-mm-dd"
          />
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          text
          @click="showEditDialog = false"
        />
        <Button
          label="Save Changes"
          @click="saveExamChanges"
          :loading="examStore.isLoading"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import { useApi } from '../composables/useApi'
import type { Exam } from '../types'
import Card from 'primevue/card'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'

const router = useRouter()
const examStore = useExamStore()
const { apiCall } = useApi()

const stats = ref({
  totalStudents: 0,
  averageScore: 0
})

const showEditDialog = ref(false)
const editingExam = ref<Partial<Exam> | null>(null)

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
  { label: 'Completed', value: 'completed' }
]

const loadStats = async () => {
  try {
    let totalStudents = 0
    let totalScore = 0
    let examCount = 0

    for (const exam of examStore.exams) {
      const resultsResponse = await apiCall(`/api/exams/${exam.id}/results`)
      const uniqueStudents = new Set(resultsResponse.results.map((r: any) => r.studentId))
      totalStudents += uniqueStudents.size

      if (resultsResponse.results.length > 0) {
        const examAverage = resultsResponse.results.reduce((sum: number, result: any) => 
          sum + result.percentage, 0) / resultsResponse.results.length
        totalScore += examAverage
        examCount++
      }
    }

    stats.value.totalStudents = totalStudents
    stats.value.averageScore = examCount > 0 ? Math.round(totalScore / examCount) : 0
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

const viewResults = (examId: number) => {
  router.push(`/exam/${examId}/results`)
}

const editExam = (exam: Exam) => {
  editingExam.value = { ...exam }
  showEditDialog.value = true
}

const saveExamChanges = async () => {
  if (!editingExam.value?.id) return

  try {
    await examStore.updateExam(editingExam.value.id, editingExam.value)
    showEditDialog.value = false
    editingExam.value = null
  } catch (error) {
    console.error('Error updating exam:', error)
  }
}

const deleteExam = async (examId: number) => {
  try {
    await examStore.deleteExam(examId)
  } catch (error) {
    console.error('Error deleting exam:', error)
  }
}

onMounted(async () => {
  await examStore.fetchExams()
  await loadStats()
})
</script>
