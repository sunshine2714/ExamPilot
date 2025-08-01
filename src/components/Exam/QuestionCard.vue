<template>
  <div class="space-y-6">
    <!-- Question Header -->
    <div class="flex items-start justify-between">
      <div class="flex-1">
        <div class="flex items-center space-x-2 mb-2">
          <Tag :value="`Question ${questionNumber}`" severity="info" />
          <Tag :value="`${question.marks} mark${question.marks > 1 ? 's' : ''}`" />
        </div>
        <h2 class="text-xl font-semibold text-gray-900 leading-relaxed">
          {{ question.question }}
        </h2>
      </div>
    </div>

    <!-- Options -->
    <div class="space-y-3">
      <div
        v-for="(option, index) in question.options"
        :key="index"
        class="border border-gray-200 rounded-lg p-4 cursor-pointer transition-all hover:border-primary-300 hover:bg-primary-50"
        :class="{
          'border-primary-500 bg-primary-50 ring-1 ring-primary-500': selectedAnswer === option,
          'hover:border-gray-300': selectedAnswer !== option
        }"
        @click="selectOption(option)"
      >
        <div class="flex items-center space-x-3">
          <RadioButton
            :input-id="`option_${questionNumber}_${index}`"
            :name="`question_${question.id}`"
            :value="option"
            :model-value="selectedAnswer"
            @update:model-value="selectOption"
          />
          <label
            :for="`option_${questionNumber}_${index}`"
            class="flex-1 cursor-pointer select-none"
          >
            <div class="flex items-center space-x-3">
              <div class="flex-shrink-0 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                {{ String.fromCharCode(65 + index) }}
              </div>
              <span class="text-gray-900">{{ option }}</span>
            </div>
            
            <!-- Selected indicator -->
            <div
              v-if="selectedAnswer === option"
              class="mt-2 flex items-center space-x-2 text-sm text-primary-600"
            >
              <i class="pi pi-check-circle"></i>
              <span>Selected</span>
            </div>
          </label>
        </div>
      </div>
    </div>

    <!-- Clear Selection -->
    <div v-if="selectedAnswer" class="flex justify-between items-center pt-4 border-t border-gray-200">
      <div class="text-sm text-gray-600">
        <i class="pi pi-info-circle mr-1"></i>
        You have selected option {{ getSelectedOptionLetter() }}
      </div>
      <Button
        label="Clear Selection"
        icon="pi pi-times"
        text
        size="small"
        @click="clearSelection"
      />
    </div>

    <!-- Help text -->
    <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
      <div class="flex items-start space-x-2">
        <i class="pi pi-info-circle text-blue-500 mt-0.5"></i>
        <div class="text-sm text-blue-700">
          <p class="font-medium mb-1">Instructions:</p>
          <ul class="list-disc list-inside space-y-1 text-xs">
            <li>Select one option by clicking on the radio button or the entire option area</li>
            <li>You can change your selection at any time before submitting</li>
            <li>Use the navigation buttons to move between questions</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Question } from '../../types'
import RadioButton from 'primevue/radiobutton'
import Button from 'primevue/button'
import Tag from 'primevue/tag'

interface Props {
  question: Question
  questionNumber: number
  selectedAnswer?: string
}

interface Emits {
  (e: 'answer-selected', questionId: number, answer: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const getSelectedOptionLetter = () => {
  if (!props.selectedAnswer) return ''
  const index = props.question.options.indexOf(props.selectedAnswer)
  return index !== -1 ? String.fromCharCode(65 + index) : ''
}

const selectOption = (option: string) => {
  emit('answer-selected', props.question.id, option)
}

const clearSelection = () => {
  emit('answer-selected', props.question.id, '')
}
</script>

<style scoped>
/* Custom styles for better visual feedback */
.option-selected {
  animation: pulse 0.3s ease-in-out;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
}
</style>
