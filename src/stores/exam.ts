import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Exam, Question, ExamResult, CreateExamData } from '../types'
import { useApi } from '../composables/useApi'

export const useExamStore = defineStore('exam', () => {
  const exams = ref<Exam[]>([])
  const currentExam = ref<Exam | null>(null)
  const examResults = ref<ExamResult[]>([])
  const isLoading = ref(false)
  const { apiCall } = useApi()

  const fetchExams = async () => {
    isLoading.value = true
    try {
      const response = await apiCall('/api/exams')
      exams.value = response.exams
    } finally {
      isLoading.value = false
    }
  }

  const fetchExam = async (id: number) => {
    isLoading.value = true
    try {
      const response = await apiCall(`/api/exams/${id}`)
      currentExam.value = response.exam
      return response.exam
    } finally {
      isLoading.value = false
    }
  }

  const createExam = async (examData: CreateExamData) => {
    isLoading.value = true
    try {
      const response = await apiCall('/api/exams', {
        method: 'POST',
        body: examData
      })
      exams.value.push(response.exam)
      return response.exam
    } finally {
      isLoading.value = false
    }
  }

  const updateExam = async (id: number, examData: Partial<Exam>) => {
    isLoading.value = true
    try {
      const response = await apiCall(`/api/exams/${id}`, {
        method: 'PUT',
        body: examData
      })
      const index = exams.value.findIndex(exam => exam.id === id)
      if (index !== -1) {
        exams.value[index] = response.exam
      }
      if (currentExam.value?.id === id) {
        currentExam.value = response.exam
      }
      return response.exam
    } finally {
      isLoading.value = false
    }
  }

  const deleteExam = async (id: number) => {
    isLoading.value = true
    try {
      await apiCall(`/api/exams/${id}`, { method: 'DELETE' })
      exams.value = exams.value.filter(exam => exam.id !== id)
      if (currentExam.value?.id === id) {
        currentExam.value = null
      }
    } finally {
      isLoading.value = false
    }
  }

  const submitExam = async (examId: number, answers: Record<number, string>) => {
    isLoading.value = true
    try {
      const response = await apiCall(`/api/exams/${examId}/submit`, {
        method: 'POST',
        body: { answers }
      })
      return response.result
    } finally {
      isLoading.value = false
    }
  }

  const fetchExamResults = async (examId: number) => {
    isLoading.value = true
    try {
      const response = await apiCall(`/api/exams/${examId}/results`)
      examResults.value = response.results
      return response.results
    } finally {
      isLoading.value = false
    }
  }

  return {
    exams,
    currentExam,
    examResults,
    isLoading,
    fetchExams,
    fetchExam,
    createExam,
    updateExam,
    deleteExam,
    submitExam,
    fetchExamResults
  }
})
