<template>
  <div v-if="exam" class="max-w-4xl mx-auto">
    <!-- Header with timer -->
    <div class="bg-white shadow-sm border-b sticky top-0 z-10">
      <div class="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ exam.title }}</h1>
          <p class="text-gray-600">{{ exam.description }}</p>
        </div>
        <div class="text-right">
          <div class="text-3xl font-bold" :class="timeWarning ? 'text-red-600' : 'text-blue-600'">
            {{ formatTime(timeRemaining) }}
          </div>
          <p class="text-sm text-gray-500">Time Remaining</p>
        </div>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="bg-white border-b px-6 py-2">
      <div class="flex items-center justify-between mb-2">
        <span class="text-sm text-gray-600">
          Question {{ currentQuestionIndex + 1 }} of {{ exam.questions?.length }}
        </span>
        <span class="text-sm text-gray-600">
          {{ answeredCount }} / {{ exam.questions?.length }} answered
        </span>
      </div>
      <ProgressBar
        :value="((currentQuestionIndex + 1) / (exam.questions?.length || 1)) * 100"
        class="h-1"
      />
    </div>

    <!-- Question content -->
    <div class="p-6">
      <Card v-if="currentQuestion" class="shadow-sm">
        <template #content>
          <QuestionCard
            :question="currentQuestion"
            :question-number="currentQuestionIndex + 1"
            :selected-answer="answers[currentQuestion.id]"
            @answer-selected="selectAnswer"
          />
        </template>
      </Card>

      <!-- Navigation buttons -->
      <div class="flex justify-between items-center mt-6">
        <Button
          label="Previous"
          icon="pi pi-chevron-left"
          text
          :disabled="currentQuestionIndex === 0"
          @click="previousQuestion"
        />

        <div class="flex gap-2">
          <Button
            v-if="currentQuestionIndex < (exam.questions?.length || 0) - 1"
            label="Next"
            icon="pi pi-chevron-right"
            icon-pos="right"
            @click="nextQuestion"
          />
          <Button
            v-else
            label="Submit Exam"
            icon="pi pi-check"
            severity="success"
            @click="confirmSubmit"
          />
        </div>
      </div>

      <!-- Question navigation -->
      <div class="mt-8">
        <h3 class="text-lg font-semibold mb-4">Question Navigation</h3>
        <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">
          <Button
            v-for="(question, index) in exam.questions"
            :key="question.id"
            :label="(index + 1).toString()"
            size="small"
            :severity="getQuestionButtonSeverity(question.id, index)"
            @click="goToQuestion(index)"
          />
        </div>
      </div>
    </div>

    <!-- Submit confirmation dialog -->
    <Dialog
      v-model:visible="showSubmitDialog"
      :style="{ width: '500px' }"
      header="Submit Exam"
      modal
    >
      <div class="space-y-4">
        <p>Are you sure you want to submit your exam?</p>
        <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div class="flex items-center space-x-2 text-yellow-800">
            <i class="pi pi-exclamation-triangle"></i>
            <p class="font-medium">Review your answers</p>
          </div>
          <ul class="mt-2 text-sm text-yellow-700">
            <li>• Answered: {{ answeredCount }} / {{ exam.questions?.length }} questions</li>
            <li>• Unanswered: {{ (exam.questions?.length || 0) - answeredCount }} questions</li>
            <li>• You cannot change answers after submission</li>
          </ul>
        </div>
      </div>

      <template #footer>
        <Button
          label="Cancel"
          text
          @click="showSubmitDialog = false"
        />
        <Button
          label="Submit Exam"
          severity="success"
          :loading="examStore.isLoading"
          @click="submitExam"
        />
      </template>
    </Dialog>
  </div>

  <!-- Loading state -->
  <div v-else class="flex items-center justify-center min-h-screen">
    <ProgressSpinner />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import type { Question } from '../types'
import Card from 'primevue/card'
import Button from 'primevue/button'
import ProgressBar from 'primevue/progressbar'
import Dialog from 'primevue/dialog'
import ProgressSpinner from 'primevue/progressspinner'
import QuestionCard from '../components/Exam/QuestionCard.vue'

const route = useRoute()
const router = useRouter()
const examStore = useExamStore()

const exam = computed(() => examStore.currentExam)
const currentQuestionIndex = ref(0)
const answers = ref<Record<number, string>>({})
const timeRemaining = ref(0)
const showSubmitDialog = ref(false)
let timer: NodeJS.Timeout | null = null

const currentQuestion = computed(() => {
  if (!exam.value?.questions) return null
  return exam.value.questions[currentQuestionIndex.value]
})

const answeredCount = computed(() => {
  return Object.keys(answers.value).length
})

const timeWarning = computed(() => {
  return timeRemaining.value <= 300 // 5 minutes warning
})

const startTimer = () => {
  if (!exam.value) return
  
  timeRemaining.value = exam.value.duration * 60 // Convert minutes to seconds
  
  timer = setInterval(() => {
    timeRemaining.value--
    
    if (timeRemaining.value <= 0) {
      // Auto-submit when time runs out
      submitExam()
    }
  }, 1000)
}

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}

const selectAnswer = (questionId: number, answer: string) => {
  answers.value[questionId] = answer
}

const nextQuestion = () => {
  if (currentQuestionIndex.value < (exam.value?.questions?.length || 0) - 1) {
    currentQuestionIndex.value++
  }
}

const previousQuestion = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

const goToQuestion = (index: number) => {
  currentQuestionIndex.value = index
}

const getQuestionButtonSeverity = (questionId: number, index: number) => {
  const isAnswered = answers.value[questionId] !== undefined
  const isCurrent = index === currentQuestionIndex.value
  
  if (isCurrent) return 'info'
  if (isAnswered) return 'success'
  return 'secondary'
}

const confirmSubmit = () => {
  showSubmitDialog.value = true
}

const submitExam = async () => {
  if (!exam.value) return
  
  try {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    
    await examStore.submitExam(exam.value.id, answers.value)
    router.push(`/exam/${exam.value.id}/results`)
  } catch (error) {
    console.error('Error submitting exam:', error)
  }
}

onMounted(async () => {
  const examId = parseInt(route.params.id as string)
  
  try {
    await examStore.fetchExam(examId)
    startTimer()
  } catch (error) {
    console.error('Error loading exam:', error)
    router.push('/student')
  }
})

onUnmounted(() => {
  if (timer) {
    clearInterval(timer)
  }
})

// Prevent page refresh during exam
window.addEventListener('beforeunload', (e) => {
  if (timer) {
    e.preventDefault()
    e.returnValue = 'Are you sure you want to leave? Your progress will be lost.'
  }
})
</script>
