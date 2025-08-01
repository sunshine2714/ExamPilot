<template>
  <Card class="h-full shadow-sm hover:shadow-md transition-all duration-300 border border-gray-200 hover:border-primary-300">
    <template #header>
      <div class="p-4 pb-0">
        <div class="flex items-start justify-between">
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
              {{ exam.title }}
            </h3>
            <p v-if="exam.description" class="text-sm text-gray-600 line-clamp-2">
              {{ exam.description }}
            </p>
          </div>
          <div class="ml-2">
            <Tag
              :value="exam.status"
              :severity="getStatusSeverity(exam.status)"
              class="capitalize"
            />
          </div>
        </div>
      </div>
    </template>

    <template #content>
      <div class="space-y-4">
        <!-- Exam Details -->
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div class="flex items-center space-x-2">
            <i class="pi pi-clock text-gray-400"></i>
            <span class="text-gray-600">{{ exam.duration }} min</span>
          </div>
          <div class="flex items-center space-x-2">
            <i class="pi pi-list text-gray-400"></i>
            <span class="text-gray-600">{{ exam.totalQuestions }} questions</span>
          </div>
          <div class="flex items-center space-x-2">
            <i class="pi pi-star text-gray-400"></i>
            <span class="text-gray-600">{{ exam.totalMarks }} marks</span>
          </div>
          <div class="flex items-center space-x-2">
            <i class="pi pi-calendar text-gray-400"></i>
            <span class="text-gray-600">{{ formatDate(exam.createdAt) }}</span>
          </div>
        </div>

        <!-- Scheduled Date -->
        <div v-if="exam.scheduledDate" class="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div class="flex items-center space-x-2 text-sm">
            <i class="pi pi-calendar-plus text-yellow-600"></i>
            <span class="text-yellow-800 font-medium">Scheduled:</span>
            <span class="text-yellow-700">{{ formatDateTime(exam.scheduledDate) }}</span>
          </div>
        </div>

        <!-- Attempt Status -->
        <div v-if="hasAttempted" class="p-3 bg-green-50 border border-green-200 rounded-lg">
          <div class="flex items-center space-x-2 text-sm">
            <i class="pi pi-check-circle text-green-600"></i>
            <span class="text-green-800 font-medium">Completed</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col space-y-2 pt-2">
          <Button
            v-if="!hasAttempted"
            :label="getActionButtonLabel()"
            :icon="getActionButtonIcon()"
            :severity="getActionButtonSeverity()"
            class="w-full"
            @click="handlePrimaryAction"
            :disabled="!canTakeExam"
          />
          
          <Button
            v-if="hasAttempted"
            label="View Result"
            icon="pi pi-eye"
            severity="info"
            outlined
            class="w-full"
            @click="handleViewResult"
          />

          <!-- Disabled state message -->
          <div v-if="!canTakeExam && !hasAttempted" class="text-xs text-gray-500 text-center mt-2">
            <i class="pi pi-info-circle mr-1"></i>
            {{ getDisabledMessage() }}
          </div>
        </div>
      </div>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Exam } from '../../types'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

interface Props {
  exam: Exam
  hasAttempted: boolean
}

interface Emits {
  (e: 'take-exam', examId: number): void
  (e: 'view-result', examId: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const canTakeExam = computed(() => {
  if (props.hasAttempted) return false
  if (props.exam.status !== 'published') return false
  
  // Check if exam is scheduled and not yet available
  if (props.exam.scheduledDate) {
    const scheduledTime = new Date(props.exam.scheduledDate).getTime()
    const currentTime = new Date().getTime()
    return currentTime >= scheduledTime
  }
  
  return true
})

const getStatusSeverity = (status: string) => {
  switch (status) {
    case 'published': return 'success'
    case 'draft': return 'warning'
    case 'completed': return 'info'
    default: return 'secondary'
  }
}

const getActionButtonLabel = () => {
  if (props.hasAttempted) return 'View Result'
  if (!canTakeExam.value) return 'Not Available'
  return 'Start Exam'
}

const getActionButtonIcon = () => {
  if (props.hasAttempted) return 'pi pi-eye'
  if (!canTakeExam.value) return 'pi pi-lock'
  return 'pi pi-play'
}

const getActionButtonSeverity = () => {
  if (props.hasAttempted) return 'info'
  if (!canTakeExam.value) return 'secondary'
  return 'success'
}

const getDisabledMessage = () => {
  if (props.exam.status !== 'published') {
    return 'Exam not yet published'
  }
  
  if (props.exam.scheduledDate) {
    const scheduledTime = new Date(props.exam.scheduledDate).getTime()
    const currentTime = new Date().getTime()
    
    if (currentTime < scheduledTime) {
      return 'Exam scheduled for later'
    }
  }
  
  return 'Exam not available'
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString()
}

const handlePrimaryAction = () => {
  if (canTakeExam.value && !props.hasAttempted) {
    emit('take-exam', props.exam.id)
  }
}

const handleViewResult = () => {
  emit('view-result', props.exam.id)
}
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
