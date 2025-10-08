<template>
  <div class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
      <div class="mt-3">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          {{ isEditing ? 'Редактировать задачу' : 'Создать задачу' }}
        </h3>
        
        <form @submit.prevent="handleSubmit">
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Заголовок *
              </label>
              <input
                v-model="form.title"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Введите заголовок задачи"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Описание *
              </label>
              <textarea
                v-model="form.description"
                required
                rows="3"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Введите описание задачи"
              ></textarea>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Статус *
                </label>
                <select
                  v-model="form.status"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="новая">Новая</option>
                  <option value="в работе">В работе</option>
                  <option value="завершена">Завершена</option>
                </select>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  Приоритет *
                </label>
                <select
                  v-model="form.priority"
                  required
                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="низкий">Низкий</option>
                  <option value="средний">Средний</option>
                  <option value="высокий">Высокий</option>
                </select>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Дедлайн
              </label>
              <input
                v-model="form.deadline"
                type="datetime-local"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <!-- Загрузка файла -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Вложение
              </label>
              <input
                ref="fileInput"
                type="file"
                accept="image/*,.pdf"
                @change="handleFileChange"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p class="text-xs text-gray-500 mt-1">
                Разрешены изображения (JPEG, PNG, GIF) и PDF файлы до 5MB
              </p>
              
              <div v-if="fileError" class="text-red-600 text-sm mt-1">
                {{ fileError }}
              </div>
              
              <div v-if="currentFile" class="mt-2 p-2 bg-gray-100 rounded-md">
                <p class="text-sm text-gray-700">
                  Выбран файл: {{ currentFile.name }} ({{ formatFileSize(currentFile.size) }})
                </p>
                <button
                  type="button"
                  @click="removeFile"
                  class="text-red-600 text-sm hover:text-red-800"
                >
                  Удалить файл
                </button>
              </div>
              
              <div v-if="existingAttachment && !currentFile" class="mt-2 p-2 bg-gray-100 rounded-md">
                <p class="text-sm text-gray-700">
                  Текущий файл: {{ existingAttachment.name }}
                </p>
                <button
                  type="button"
                  @click="removeExistingFile"
                  class="text-red-600 text-sm hover:text-red-800"
                >
                  Удалить файл
                </button>
              </div>
            </div>
          </div>
          
          <div class="flex justify-end space-x-3 mt-6">
            <button
              type="button"
              @click="$emit('close')"
              class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              :disabled="isLoading"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {{ isLoading ? 'Сохранение...' : (isEditing ? 'Сохранить' : 'Создать') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Task } from '@/types'
import { validateFile, fileToBase64 } from '@/utils/fileValidation'

interface Props {
  task?: Task | null
}

interface Emits {
  (e: 'close'): void
  (e: 'save', taskData: any): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const fileInput = ref<HTMLInputElement>()
const currentFile = ref<File | null>(null)
const fileError = ref('')
const isLoading = ref(false)

const isEditing = computed(() => !!props.task)
const existingAttachment = computed(() => props.task?.attachment)

const form = ref({
  title: '',
  description: '',
  status: 'новая' as const,
  priority: 'средний' as const,
  deadline: '',
  attachment: null as any
})

onMounted(() => {
  if (props.task) {
    form.value.title = props.task.title
    form.value.description = props.task.description
    form.value.status = props.task.status
    form.value.priority = props.task.priority
    form.value.deadline = props.task.deadline ? new Date(props.task.deadline).toISOString().slice(0, 16) : ''
  }
})

async function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (!file) {
    currentFile.value = null
    return
  }

  const validation = validateFile(file)
  if (!validation.isValid) {
    fileError.value = validation.error || 'Неверный файл'
    currentFile.value = null
    return
  }

  fileError.value = ''
  currentFile.value = file
}

function removeFile() {
  currentFile.value = null
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function removeExistingFile() {
  form.value.attachment = null
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

async function handleSubmit() {
  if (!form.value.title || !form.value.description) {
    return
  }

  isLoading.value = true

  try {
    let attachment = null

    // Обработка нового файла
    if (currentFile.value) {
      const base64 = await fileToBase64(currentFile.value)
      attachment = {
        name: currentFile.value.name,
        type: currentFile.value.type,
        size: currentFile.value.size,
        data: base64
      }
    } else if (existingAttachment.value && !form.value.attachment) {
      // Используем существующий файл
      attachment = existingAttachment.value
    }

    const taskData = {
      title: form.value.title,
      description: form.value.description,
      status: form.value.status,
      priority: form.value.priority,
      deadline: form.value.deadline || undefined,
      attachment
    }

    emit('save', taskData)
  } catch (error) {
    console.error('Ошибка обработки файла:', error)
  } finally {
    isLoading.value = false
  }
}
</script>
