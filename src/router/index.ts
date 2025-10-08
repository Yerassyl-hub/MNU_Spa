import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: () => import('@/views/HomeView.vue')
        },
        {
            path: '/login',
            name: 'login',
            component: () => import('@/views/LoginView.vue'),
            meta: { requiresGuest: true }
        },
        {
            path: '/register',
            name: 'register',
            component: () => import('@/views/RegisterView.vue'),
            meta: { requiresGuest: true }
        },
        {
            path: '/tasks',
            name: 'tasks',
            component: () => import('@/views/TasksView.vue'),
            meta: { requiresAuth: true }
        },
        {
            path: '/tasks/:id',
            name: 'task-detail',
            component: () => import('@/views/TaskDetailView.vue'),
            meta: { requiresAuth: true }
        },
        {
            path: '/chat',
            name: 'chat',
            component: () => import('@/views/ChatView.vue'),
            meta: { requiresAuth: true }
        }
    ]
})

// Защита маршрутов
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    // Проверяем, требует ли маршрут аутентификации
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next({ name: 'login' })
        return
    }

    // Проверяем, требует ли маршрут, чтобы пользователь был гостем (не авторизован)
    if (to.meta.requiresGuest && authStore.isAuthenticated) {
        next({ name: 'tasks' })
        return
    }

    next()
})

export default router
