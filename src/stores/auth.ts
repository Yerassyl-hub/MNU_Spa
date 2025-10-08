import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { hashPassword, verifyPassword } from '@/utils/crypto'
import { STORAGE_KEYS, saveToStorage, loadFromStorage } from '@/utils/storage'

export const useAuthStore = defineStore('auth', () => {
    const currentUser = ref<User | null>(null)
    const users = ref<User[]>([])

    // Загружаем данные при инициализации
    users.value = loadFromStorage(STORAGE_KEYS.USERS, [])
    currentUser.value = loadFromStorage(STORAGE_KEYS.CURRENT_USER, null)

    const isAuthenticated = computed(() => currentUser.value !== null)

    async function register(email: string, password: string): Promise<{ success: boolean; error?: string }> {
        try {
            // Проверяем, существует ли пользователь
            const existingUser = users.value.find(u => u.email === email)
            if (existingUser) {
                return { success: false, error: 'Пользователь с таким email уже существует' }
            }

            // Хешируем пароль
            const passwordHash = await hashPassword(password)

            // Создаем нового пользователя
            const newUser: User = {
                id: crypto.randomUUID(),
                email,
                passwordHash,
                createdAt: new Date().toISOString()
            }

            // Добавляем пользователя
            users.value.push(newUser)
            saveToStorage(STORAGE_KEYS.USERS, users.value)

            return { success: true }
        } catch (error) {
            return { success: false, error: 'Ошибка при регистрации' }
        }
    }

    async function login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
        try {
            const user = users.value.find(u => u.email === email)
            if (!user) {
                return { success: false, error: 'Пользователь не найден' }
            }

            const isValidPassword = await verifyPassword(password, user.passwordHash)
            if (!isValidPassword) {
                return { success: false, error: 'Неверный пароль' }
            }

            currentUser.value = user
            saveToStorage(STORAGE_KEYS.CURRENT_USER, currentUser.value)

            return { success: true }
        } catch (error) {
            return { success: false, error: 'Ошибка при входе' }
        }
    }

    function logout(): void {
        currentUser.value = null
        saveToStorage(STORAGE_KEYS.CURRENT_USER, null)
    }

    return {
        currentUser,
        users,
        isAuthenticated,
        register,
        login,
        logout
    }
})
