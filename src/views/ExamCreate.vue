<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Create New Exam</h1>
        <p class="text-gray-600">Set up your exam with questions and settings</p>
      </div>
      <Button
        label="Cancel"
        text
        @click="$router.go(-1)"
      />
    </div>

    <form @submit.prevent="createExam" class="space-y-6">
      <!-- Basic Information -->
      <Card>
        <template #title>Basic Information</template>
        <template #content>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Exam Title *
              </label>
              <InputText
                v-model="examForm.title"
                class="w-full"
                placeholder="Enter exam title"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes) *
              </label>
              <InputNumber
                v-model="examForm.duration"
                class="w-full"
                :min="1"
                :max="300"
                placeholder="90"
                required
              />
            </div>
          </div>

          <div class="mt-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <Textarea
              v-model="examForm.description"
              class="w-full"
              :rows="3"
              placeholder="Enter exam description (optional)"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <Dropdown
                v-model="examForm.status"
                :options="statusOptions"
                option-label="label"
                option-value="value"
                class="w-full"
                placeholder="Select status"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">
                Scheduled Date (optional)
              </label>
              <Calendar
                v-model="examForm.scheduledDate"
                class="w-full"
                show-time
                date-format="yy-mm-dd"
                placeholder="Select date and time"
              />
            </div>
          </div>
        </template>
      </Card>

      <!-- Questions -->
      <Card>
        <template #title>
          <div class="flex items-center justify-between">
            <span>Questions ({{ examForm.questions.length }})</span>
            <Button
              label="Add Question"
              icon="pi pi-plus"
              size="small"
              @click="addQuestion"
            />
          </div>
        </template>
        <template #content>
          <div v-if="examForm.questions.length === 0" class="text-center py-8">
            <i class="pi pi-question-circle text-4xl text-gray-400 mb-4"></i>
            <p class="text-gray-500 mb-4">No questions added yet</p>
            <Button
              label="Add First Question"
              icon="pi pi-plus"
              @click="addQuestion"
            />
          </div>

          <div v-else class="space-y-6">
            <div
              v-for="(question, index) in examForm.questions"
              :key="index"
              class="border border-gray-200 rounded-lg p-4"
            >
              <div class="flex items-start justify-between mb-4">
                <h4 class="font-medium">Question {{ index + 1 }}</h4>
                <Button
                  icon="pi pi-trash"
                  size="small"
                  text
                  severity="danger"
                  @click="removeQuestion(index)"
                />
              </div>

              <div class="space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Question Text *
                  </label>
                  <Textarea
                    v-model="question.question"
                    class="w-full"
                    :rows="2"
                    placeholder="Enter your question"
                    required
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-2">
                    Options *
                  </label>
                  <div class="space-y-2">
                    <div
                      v-for="(option, optionIndex) in question.options"
                      :key="optionIndex"
                      class="flex items-center gap-3"
                    >
                      <RadioButton
                        :input-id="`q${index}_option${optionIndex}`"
                        :name="`question_${index}`"
                        :value="option"
                        v-model="question.correctAnswer"
                      />
                      <InputText
                        v-model="question.options[optionIndex]"
                        class="flex-1"
                        :placeholder="`Option ${String.fromCharCode(65 + optionIndex)}`"
                        required
                      />
                      <Button
                        v-if="question.options.length > 2"
                        icon="pi pi-times"
                        size="small"
                        text
                        severity="danger"
                        @click="removeOption(index, optionIndex)"
                      />
                    </div>
                  </div>

                  <Button
                    v-if="question.options.length < 6"
                    label="Add Option"
                    icon="pi pi-plus"
                    size="small"
                    text
                    class="mt-2"
                    @click="addOption(index)"
                  />
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Marks
                    </label>
                    <InputNumber
                      v-model="question.marks"
                      class="w-full"
                      :min="1"
                      :max="10"
                      placeholder="1"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2">
                      Correct Answer
                    </label>
                    <p class="text-sm text-green-600 mt-2">
                      {{ question.correctAnswer || 'Select correct option above' }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </template>
      </Card>

      <!-- Submit Buttons -->
      <div class="flex justify-end gap-4">
        <Button
          label="Cancel"
          text
          @click="$router.go(-1)"
        />
        <Button
          type="submit"
          label="Create Exam"
          :loading="examStore.isLoading"
          :disabled="!isFormValid"
        />
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useExamStore } from '../stores/exam'
import type { CreateExamData } from '../types'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Textarea from 'primevue/textarea'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Button from 'primevue/button'
import RadioButton from 'primevue/radiobutton'

const router = useRouter()
const examStore = useExamStore()

const examForm = reactive<CreateExamData>({
  title: '',
  description: '',
  duration: 60,
  status: 'draft',
  scheduledDate: '',
  questions: []
})

const statusOptions = [
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' }
]

const isFormValid = computed(() => {
  return examForm.title.trim() !== '' &&
         examForm.duration > 0 &&
         examForm.questions.length > 0 &&
         examForm.questions.every(q => 
           q.question.trim() !== '' &&
           q.options.every(opt => opt.trim() !== '') &&
           q.correctAnswer !== '' &&
           q.marks > 0
         )
})

const addQuestion = () => {
  examForm.questions.push({
    question: '',
    options: ['', ''],
    correctAnswer: '',
    marks: 1
  })
}

const removeQuestion = (index: number) => {
  examForm.questions.splice(index, 1)
}

const addOption = (questionIndex: number) => {
  examForm.questions[questionIndex].options.push('')
}

const removeOption = (questionIndex: number, optionIndex: number) => {
  const question = examForm.questions[questionIndex]
  const removedOption = question.options[optionIndex]
  
  // If the removed option was the correct answer, reset correct answer
  if (question.correctAnswer === removedOption) {
    question.correctAnswer = ''
  }
  
  question.options.splice(optionIndex, 1)
}

const createExam = async () => {
  if (!isFormValid.value) return

  try {
    await examStore.createExam(examForm)
    router.push('/teacher')
  } catch (error) {
    console.error('Error creating exam:', error)
  }
}
</script>
