<template>
  <div class="px-4 py-6 sm:px-0">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-gray-900">Мои задачи</h1>
      <button
        @click="showCreateModal = true"
        class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
      >
        Создать задачу
      </button>
    </div>

    <!-- Фильтры и поиск -->
    <div class="bg-white p-6 rounded-lg shadow-sm mb-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Поиск</label>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Поиск по заголовку или описанию..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Статус</label>
          <select
            v-model="statusFilter"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все статусы</option>
            <option value="новая">Новая</option>
            <option value="в работе">В работе</option>
            <option value="завершена">Завершена</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Приоритет</label>
          <select
            v-model="priorityFilter"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Все приоритеты</option>
            <option value="низкий">Низкий</option>
            <option value="средний">Средний</option>
            <option value="высокий">Высокий</option>
          </select>
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Сортировка</label>
          <select
            v-model="sortField"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="createdAt">По дате создания</option>
            <option value="deadline">По дедлайну</option>
            <option value="priority">По приоритету</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Список задач -->
    <div class="grid grid-cols-1 gap-4">
      <div
        v-for="task in filteredTasks"
        :key="task.id"
        class="bg-white p-6 rounded-lg shadow-sm border-l-4"
        :class="getPriorityBorderClass(task.priority)"
      >
        <div class="flex justify-between items-start">
          <div class="flex-1">
            <h3 class="text-lg font-semibold text-gray-900 mb-2">{{ task.title }}</h3>
            <p class="text-gray-600 mb-3">{{ task.description }}</p>
            
            <div class="flex items-center space-x-4 text-sm text-gray-500">
              <span class="flex items-center">
                <span class="w-2 h-2 rounded-full mr-2" :class="getStatusColorClass(task.status)"></span>
                {{ task.status }}
              </span>
              <span class="px-2 py-1 rounded-full text-xs" :class="getPriorityClass(task.priority)">
                {{ task.priority }}
              </span>
              <span>Создана: {{ formatDate(task.createdAt) }}</span>
              <span v-if="task.deadline">Дедлайн: {{ formatDate(task.deadline) }}</span>
            </div>
          </div>
          
          <div class="flex space-x-2 ml-4">
            <router-link
              :to="`/tasks/${task.id}`"
              class="text-blue-600 hover:text-blue-800"
            >
              Просмотр
            </router-link>
            <button
              @click="editTask(task)"
              class="text-green-600 hover:text-green-800"
            >
              Редактировать
            </button>
            <button
              @click="deleteTask(task.id)"
              class="text-red-600 hover:text-red-800"
            >
              Удалить
            </button>
          </div>
        </div>
      </div>
      
      <div v-if="filteredTasks.length === 0" class="text-center py-12">
        <p class="text-gray-500 text-lg">Задачи не найдены</p>
        <button
          @click="showCreateModal = true"
          class="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Создать первую задачу
        </button>
      </div>
    </div>

    <!-- Модальное окно создания/редактирования -->
    <TaskModal
      v-if="showCreateModal || editingTask"
      :task="editingTask"
      @close="closeModal"
      @save="handleSaveTask"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useTasksStore } from '@/stores/tasks'
import type { Task, TaskFilters, TaskSort } from '@/types'
import TaskModal from '@/components/TaskModal.vue'

const tasksStore = useTasksStore()

const showCreateModal = ref(false)
const editingTask = ref<Task | null>(null)

// Фильтры
const searchQuery = ref('')
const statusFilter = ref<TaskFilters['status']>('')
const priorityFilter = ref<TaskFilters['priority']>('')
const sortField = ref<TaskSort['field']>('createdAt')

// Отфильтрованные задачи
const filteredTasks = computed(() => {
  let tasks = tasksStore.userTasks

  // Поиск
  if (searchQuery.value) {
    const search = searchQuery.value.toLowerCase()
    tasks = tasks.filter(task =>
      task.title.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search)
    )
  }

  // Фильтр по статусу
  if (statusFilter.value) {
    tasks = tasks.filter(task => task.status === statusFilter.value)
  }

  // Фильтр по приоритету
  if (priorityFilter.value) {
    tasks = tasks.filter(task => task.priority === priorityFilter.value)
  }

  return tasks
})

// Применяем фильтры к store
watch([statusFilter, priorityFilter, searchQuery], () => {
  tasksStore.setFilters({
    status: statusFilter.value || undefined,
    priority: priorityFilter.value || undefined,
    search: searchQuery.value || undefined
  })
})

watch(sortField, () => {
  tasksStore.setSort({
    field: sortField.value,
    order: 'desc'
  })
})

function getPriorityBorderClass(priority: string): string {
  switch (priority) {
    case 'высокий': return 'border-red-500'
    case 'средний': return 'border-yellow-500'
    case 'низкий': return 'border-green-500'
    default: return 'border-gray-300'
  }
}

function getStatusColorClass(status: string): string {
  switch (status) {
    case 'новая': return 'bg-blue-500'
    case 'в работе': return 'bg-yellow-500'
    case 'завершена': return 'bg-green-500'
    default: return 'bg-gray-500'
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

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('ru-RU')
}

function editTask(task: Task): void {
  editingTask.value = task
  showCreateModal.value = false
}

function deleteTask(taskId: string): void {
  if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
    tasksStore.deleteTask(taskId)
  }
}

function closeModal(): void {
  showCreateModal.value = false
  editingTask.value = null
}

function handleSaveTask(taskData: any): void {
  if (editingTask.value) {
    tasksStore.updateTask(editingTask.value.id, taskData)
  } else {
    tasksStore.createTask(taskData)
  }
  closeModal()
}
</script>
