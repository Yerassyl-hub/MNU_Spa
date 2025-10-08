import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Task, TaskFilters, TaskSort, TaskStatus, TaskPriority } from '@/types'
import { STORAGE_KEYS, saveToStorage, loadFromStorage } from '@/utils/storage'
import { useAuthStore } from './auth'

export const useTasksStore = defineStore('tasks', () => {
    const tasks = ref<Task[]>([])
    const filters = ref<TaskFilters>({})
    const sort = ref<TaskSort>({ field: 'createdAt', order: 'desc' })

    // Загружаем задачи при инициализации
    tasks.value = loadFromStorage(STORAGE_KEYS.TASKS, [])

    // Получаем задачи текущего пользователя
    const userTasks = computed(() => {
        const authStore = useAuthStore()
        if (!authStore.currentUser) return []

        let filteredTasks = tasks.value.filter(task => task.userId === authStore.currentUser!.id)

        // Применяем фильтры
        if (filters.value.status) {
            filteredTasks = filteredTasks.filter(task => task.status === filters.value.status)
        }
        if (filters.value.priority) {
            filteredTasks = filteredTasks.filter(task => task.priority === filters.value.priority)
        }
        if (filters.value.search) {
            const search = filters.value.search.toLowerCase()
            filteredTasks = filteredTasks.filter(task =>
                task.title.toLowerCase().includes(search) ||
                task.description.toLowerCase().includes(search)
            )
        }

        // Применяем сортировку
        filteredTasks.sort((a, b) => {
            let aValue: any = a[sort.value.field]
            let bValue: any = b[sort.value.field]

            // Специальная обработка для приоритета
            if (sort.value.field === 'priority') {
                const priorityOrder = { 'низкий': 1, 'средний': 2, 'высокий': 3 }
                aValue = priorityOrder[a.priority as keyof typeof priorityOrder]
                bValue = priorityOrder[b.priority as keyof typeof priorityOrder]
            }

            if (aValue < bValue) return sort.value.order === 'asc' ? -1 : 1
            if (aValue > bValue) return sort.value.order === 'asc' ? 1 : -1
            return 0
        })

        return filteredTasks
    })

    function createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'userId'>): void {
        const authStore = useAuthStore()
        if (!authStore.currentUser) return

        const newTask: Task = {
            ...taskData,
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            userId: authStore.currentUser.id
        }

        tasks.value.push(newTask)
        saveToStorage(STORAGE_KEYS.TASKS, tasks.value)
    }

    function updateTask(id: string, updates: Partial<Task>): void {
        const index = tasks.value.findIndex(task => task.id === id)
        if (index !== -1) {
            tasks.value[index] = { ...tasks.value[index], ...updates }
            saveToStorage(STORAGE_KEYS.TASKS, tasks.value)
        }
    }

    function deleteTask(id: string): void {
        const index = tasks.value.findIndex(task => task.id === id)
        if (index !== -1) {
            tasks.value.splice(index, 1)
            saveToStorage(STORAGE_KEYS.TASKS, tasks.value)
        }
    }

    function setFilters(newFilters: TaskFilters): void {
        filters.value = newFilters
    }

    function setSort(newSort: TaskSort): void {
        sort.value = newSort
    }

    function getTaskById(id: string): Task | undefined {
        return tasks.value.find(task => task.id === id)
    }

    return {
        tasks,
        userTasks,
        filters,
        sort,
        createTask,
        updateTask,
        deleteTask,
        setFilters,
        setSort,
        getTaskById
    }
})
