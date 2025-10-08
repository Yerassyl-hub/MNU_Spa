import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ChatMessage } from '@/types'
import { STORAGE_KEYS, saveToStorage, loadFromStorage } from '@/utils/storage'
import { useAuthStore } from './auth'

export const useChatStore = defineStore('chat', () => {
    const messages = ref<ChatMessage[]>([])
    const isLoading = ref(false)

    // Загружаем сообщения при инициализации
    messages.value = loadFromStorage(STORAGE_KEYS.CHAT_MESSAGES, [])

    async function sendMessage(text: string): Promise<{ success: boolean; error?: string }> {
        const authStore = useAuthStore()
        if (!authStore.currentUser) {
            return { success: false, error: 'Необходимо войти в систему' }
        }

        isLoading.value = true

        try {
            const newMessage: ChatMessage = {
                id: crypto.randomUUID(),
                text,
                timestamp: new Date().toISOString(),
                userId: authStore.currentUser.id
            }

            // Добавляем сообщение в локальное хранилище
            messages.value.push(newMessage)
            saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, messages.value)

            // Отправляем на webhook
            const response = await fetch('https://mnu.kz/webhook/e104e40e-6134-4825-a6f0-8a646d882662/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    userId: authStore.currentUser.id,
                    timestamp: newMessage.timestamp
                })
            })

            if (!response.ok) {
                throw new Error('Ошибка отправки сообщения')
            }

            return { success: true }
        } catch (error) {
            console.error('Ошибка отправки сообщения:', error)
            return { success: false, error: 'Ошибка отправки сообщения' }
        } finally {
            isLoading.value = false
        }
    }

    function rateMessage(messageId: string, rating: number): void {
        const message = messages.value.find(m => m.id === messageId)
        if (message) {
            message.rating = rating
            saveToStorage(STORAGE_KEYS.CHAT_MESSAGES, messages.value)
        }
    }

    function getMessagesByUser(userId: string): ChatMessage[] {
        return messages.value.filter(message => message.userId === userId)
    }

    return {
        messages,
        isLoading,
        sendMessage,
        rateMessage,
        getMessagesByUser
    }
})
