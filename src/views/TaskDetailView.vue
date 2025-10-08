<template>
  <div class="px-4 py-6 sm:px-0">
    <div v-if="task" class="max-w-4xl mx-auto">
      <!-- Заголовок страницы -->
      <div class="flex justify-between items-center mb-6">
        <button
          @click="$router.back()"
          class="flex items-center text-gray-600 hover:text-gray-800"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
          </svg>
          Назад
        </button>
        <button
          @click="editTask"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Редактировать
        </button>
      </div>

      <!-- Основная информация о задаче -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
        <div class="flex items-start justify-between mb-4">
          <h1 class="text-3xl font-bold text-gray-900">{{ task.title }}</h1>
          <div class="flex items-center space-x-2">
            <span class="px-3 py-1 rounded-full text-sm font-medium" :class="getStatusClass(task.status)">
              {{ task.status }}
            </span>
            <span class="px-3 py-1 rounded-full text-sm font-medium" :class="getPriorityClass(task.priority)">
              {{ task.priority }}
            </span>
          </div>
        </div>

        <div class="prose max-w-none">
          <p class="text-gray-700 text-lg leading-relaxed">{{ task.description }}</p>
        </div>

        <!-- Метаданные -->
        <div class="mt-6 pt-6 border-t border-gray-200">
          <dl class="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt class="text-sm font-medium text-gray-500">Дата создания</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(task.createdAt) }}</dd>
            </div>
            <div v-if="task.deadline">
              <dt class="text-sm font-medium text-gray-500">Дедлайн</dt>
              <dd class="mt-1 text-sm text-gray-900">{{ formatDate(task.deadline) }}</dd>
            </div>
          </dl>
        </div>
      </div>

      <!-- Вложение -->
      <div v-if="task.attachment" class="bg-white rounded-lg shadow-sm p-6">
        <h3 class="text-lg font-semibold text-gray-900 mb-4">Вложение</h3>
        
        <div class="border border-gray-200 rounded-lg p-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center">
              <div class="flex-shrink-0">
                <svg v-if="task.attachment.type === 'application/pdf'" class="w-8 h-8 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clip-rule="evenodd"></path>
                </svg>
                <svg v-else class="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-900">{{ task.attachment.name }}</p>
                <p class="text-sm text-gray-500">{{ formatFileSize(task.attachment.size) }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <button
                @click="downloadAttachment"
                class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
              >
                Скачать
              </button>
              <button
                @click="viewAttachment"
                v-if="isImage(task.attachment.type)"
                class="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
              >
                Просмотр
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Модальное окно просмотра изображения -->
      <div v-if="showImageModal" class="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50" @click="showImageModal = false">
        <div class="max-w-4xl max-h-full p-4">
          <img :src="getImageSrc()" alt="Просмотр изображения" class="max-w-full max-h-full object-contain">
        </div>
      </div>
    </div>

    <div v-else class="text-center py-12">
      <p class="text-gray-500 text-lg">Задача не найдена</p>
      <router-link to="/tasks" class="text-blue-600 hover:text-blue-800 mt-4 inline-block">
        Вернуться к списку задач
      </router-link>
    </div>

    <!-- Модальное окно редактирования -->
    <TaskModal
      v-if="showEditModal"
      :task="task"
      @close="showEditModal = false"
      @save="handleUpdateTask"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTasksStore } from '@/stores/tasks'
import TaskModal from '@/components/TaskModal.vue'

const route = useRoute()
const router = useRouter()
const tasksStore = useTasksStore()

const showEditModal = ref(false)
const showImageModal = ref(false)

const task = computed(() => {
  const taskId = route.params.id as string
  return tasksStore.getTaskById(taskId)
})

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleString('ru-RU')
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getStatusClass(status: string): string {
  switch (status) {
    case 'новая': return 'bg-blue-100 text-blue-800'
    case 'в работе': return 'bg-yellow-100 text-yellow-800'
    case 'завершена': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function getPriorityClass(priority: string): string {
  switch (priority) {
    case 'высокий': return 'bg-red-100 text-red-800'
    case 'средний': return 'bg-yellow-100 text-yellow-800'
    case 'низкий': return 'bg-green-100 text-green-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

function isImage(type: string): boolean {
  return type.startsWith('image/')
}

function editTask(): void {
  showEditModal.value = true
}

function handleUpdateTask(taskData: any): void {
  if (task.value) {
    tasksStore.updateTask(task.value.id, taskData)
    showEditModal.value = false
  }
}

function downloadAttachment(): void {
  if (!task.value?.attachment) return

  const link = document.createElement('a')
  link.href = `data:${task.value.attachment.type};base64,${task.value.attachment.data}`
  link.download = task.value.attachment.name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function viewAttachment(): void {
  if (task.value?.attachment && isImage(task.value.attachment.type)) {
    showImageModal.value = true
  }
}

function getImageSrc(): string {
  if (!task.value?.attachment) return ''
  return `data:${task.value.attachment.type};base64,${task.value.attachment.data}`
}

onMounted(() => {
  if (!task.value) {
    router.push('/tasks')
  }
})
</script>
