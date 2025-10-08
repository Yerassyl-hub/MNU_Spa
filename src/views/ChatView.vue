<template>
  <div class="px-4 py-6 sm:px-0">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold text-gray-900 mb-6">Чат поддержки</h1>
      
      <div class="bg-white rounded-lg shadow-sm">
        <!-- Заголовок чата -->
        <div class="border-b border-gray-200 p-4">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-semibold text-gray-900">MNU Support Chat</h2>
            <div class="flex items-center text-sm text-gray-500">
              <div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Онлайн
            </div>
          </div>
        </div>

        <!-- Область сообщений -->
        <div ref="messagesContainer" class="h-96 overflow-y-auto p-4 space-y-4">
          <div v-if="userMessages.length === 0" class="text-center text-gray-500 py-8">
            <p>Начните диалог, отправив первое сообщение</p>
          </div>
          
          <div
            v-for="message in userMessages"
            :key="message.id"
            class="flex justify-end"
          >
            <div class="max-w-xs lg:max-w-md">
              <div class="bg-blue-600 text-white p-3 rounded-lg">
                <p class="text-sm">{{ message.text }}</p>
                <p class="text-xs text-blue-200 mt-1">
                  {{ formatTime(message.timestamp) }}
                </p>
              </div>
              
              <!-- Рейтинг сообщения -->
              <div class="flex items-center justify-end mt-2">
                <span class="text-xs text-gray-500 mr-2">Оцените ответ:</span>
                <div class="flex space-x-1">
                  <button
                    v-for="star in 5"
                    :key="star"
                    @click="rateMessage(message.id, star)"
                    class="text-gray-300 hover:text-yellow-400 transition-colors"
                    :class="{ 'text-yellow-400': message.rating && star <= message.rating }"
                  >
                    <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Индикатор загрузки -->
          <div v-if="isLoading" class="flex justify-start">
            <div class="bg-gray-200 p-3 rounded-lg">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Поле ввода -->
        <div class="border-t border-gray-200 p-4">
          <form @submit.prevent="sendMessage" class="flex space-x-3">
            <input
              v-model="messageText"
              type="text"
              placeholder="Введите ваше сообщение..."
              :disabled="isLoading"
              class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            />
            <button
              type="submit"
              :disabled="!messageText.trim() || isLoading"
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Отправить
            </button>
          </form>
          
          <div v-if="error" class="text-red-600 text-sm mt-2">
            {{ error }}
          </div>
        </div>
      </div>

      <!-- Статистика чата -->
      <div class="mt-6 bg-gray-50 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-gray-900 mb-3">Статистика чата</h3>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="text-center">
            <div class="text-2xl font-bold text-blue-600">{{ userMessages.length }}</div>
            <div class="text-sm text-gray-600">Всего сообщений</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-green-600">{{ ratedMessagesCount }}</div>
            <div class="text-sm text-gray-600">Оцененных сообщений</div>
          </div>
          <div class="text-center">
            <div class="text-2xl font-bold text-yellow-600">{{ averageRating.toFixed(1) }}</div>
            <div class="text-sm text-gray-600">Средняя оценка</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'
import { useChatStore } from '@/stores/chat'
import { useAuthStore } from '@/stores/auth'

const chatStore = useChatStore()
const authStore = useAuthStore()

const messageText = ref('')
const error = ref('')
const messagesContainer = ref<HTMLElement>()

const isLoading = computed(() => chatStore.isLoading)
const userMessages = computed(() => {
  if (!authStore.currentUser) return []
  return chatStore.getMessagesByUser(authStore.currentUser.id)
})

const ratedMessagesCount = computed(() => {
  return userMessages.value.filter(msg => msg.rating).length
})

const averageRating = computed(() => {
  const ratedMessages = userMessages.value.filter(msg => msg.rating)
  if (ratedMessages.length === 0) return 0
  const sum = ratedMessages.reduce((acc, msg) => acc + (msg.rating || 0), 0)
  return sum / ratedMessages.length
})

function formatTime(timestamp: string): string {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

async function sendMessage() {
  if (!messageText.value.trim() || isLoading.value) return

  const text = messageText.value.trim()
  messageText.value = ''
  error.value = ''

  const result = await chatStore.sendMessage(text)
  
  if (!result.success) {
    error.value = result.error || 'Ошибка отправки сообщения'
  }
  
  // Прокручиваем к последнему сообщению
  await nextTick()
  scrollToBottom()
}

function rateMessage(messageId: string, rating: number) {
  chatStore.rateMessage(messageId, rating)
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

onMounted(() => {
  scrollToBottom()
})
</script>
