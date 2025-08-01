export type UserRole = 'admin' | 'teacher' | 'student'

export interface User {
  id: number
  username: string
  email: string
  role: UserRole
  firstName: string
  lastName: string
  createdAt: string
  updatedAt?: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  email: string
  password: string
  role: UserRole
  firstName: string
  lastName: string
}

export interface Question {
  id: number
  examId: number
  question: string
  options: string[]
  correctAnswer: string
  marks: number
  createdAt: string
}

export interface Exam {
  id: number
  title: string
  description: string
  duration: number
  totalQuestions: number
  totalMarks: number
  createdBy: number
  createdAt: string
  updatedAt?: string
  scheduledDate?: string
  status: 'draft' | 'published' | 'completed'
  questions?: Question[]
}

export interface CreateExamData {
  title: string
  description?: string
  duration: number
  questions: {
    question: string
    options: string[]
    correctAnswer: string
    marks?: number
  }[]
  scheduledDate?: string
  status?: 'draft' | 'published'
}

export interface ExamResult {
  id: number
  examId: number
  studentId: number
  answers: Record<number, string>
  score: number
  totalMarks: number
  percentage: number
  submittedAt: string
  student?: {
    id: number
    firstName: string
    lastName: string
    email: string
  }
  detailedResults?: {
    questionId: number
    question: string
    studentAnswer: string
    correctAnswer: string
    isCorrect: boolean
    marks: number
    earnedMarks: number
  }[]
}

export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}
