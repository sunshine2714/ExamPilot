import { useToast } from 'primevue/usetoast'

const API_BASE_URL = 'http://localhost:8000'

export function useApi() {
  const toast = useToast()

  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    const url = `${API_BASE_URL}${endpoint}`
    
    const config: RequestInit = {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    }

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body)
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        let errorMessage = 'An error occurred'
        
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || errorMessage
        } catch {
          errorMessage = response.statusText || errorMessage
        }
        
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: errorMessage,
          life: 5000
        })
        
        throw new Error(errorMessage)
      }

      const data = await response.json()
      return data
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        const message = 'Network error. Please check your connection.'
        toast.add({
          severity: 'error',
          summary: 'Network Error',
          detail: message,
          life: 5000
        })
        throw new Error(message)
      }
      throw error
    }
  }

  return {
    apiCall
  }
}
