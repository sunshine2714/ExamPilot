import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import type { UserRole } from '../types'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/LoginView.vue'),
      meta: { requiresGuest: true }
    },
    {
      path: '/',
      name: 'Dashboard',
      redirect: (to) => {
        const authStore = useAuthStore()
        if (!authStore.user) return '/login'
        
        switch (authStore.user.role) {
          case 'admin':
            return '/admin'
          case 'teacher':
            return '/teacher'
          case 'student':
            return '/student'
          default:
            return '/login'
        }
      }
    },
    {
      path: '/admin',
      name: 'AdminDashboard',
      component: () => import('../views/AdminDashboard.vue'),
      meta: { requiresAuth: true, roles: ['admin'] }
    },
    {
      path: '/teacher',
      name: 'TeacherDashboard',
      component: () => import('../views/TeacherDashboard.vue'),
      meta: { requiresAuth: true, roles: ['teacher'] }
    },
    {
      path: '/student',
      name: 'StudentDashboard',
      component: () => import('../views/StudentDashboard.vue'),
      meta: { requiresAuth: true, roles: ['student'] }
    },
    {
      path: '/exam/create',
      name: 'ExamCreate',
      component: () => import('../views/ExamCreate.vue'),
      meta: { requiresAuth: true, roles: ['teacher', 'admin'] }
    },
    {
      path: '/exam/:id/take',
      name: 'ExamTake',
      component: () => import('../views/ExamTake.vue'),
      meta: { requiresAuth: true, roles: ['student'] }
    },
    {
      path: '/exam/:id/results',
      name: 'ExamResults',
      component: () => import('../views/ExamResults.vue'),
      meta: { requiresAuth: true }
    }
  ]
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Wait for auth check to complete
  if (!authStore.isInitialized) {
    await authStore.checkAuth()
  }
  
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiresGuest = to.matched.some(record => record.meta.requiresGuest)
  const requiredRoles = to.meta.roles as UserRole[] | undefined
  
  if (requiresGuest && authStore.isAuthenticated) {
    return next('/')
  }
  
  if (requiresAuth && !authStore.isAuthenticated) {
    return next('/login')
  }
  
  if (requiredRoles && authStore.user && !requiredRoles.includes(authStore.user.role)) {
    return next('/')
  }
  
  next()
})

export default router
