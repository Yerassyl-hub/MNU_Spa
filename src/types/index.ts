// Типы для пользователей
export interface User {
    id: string
    email: string
    passwordHash: string
    createdAt: string
}

// Типы для задач
export type TaskStatus = 'новая' | 'в работе' | 'завершена'
export type TaskPriority = 'низкий' | 'средний' | 'высокий'

export interface Task {
    id: string
    title: string
    description: string
    status: TaskStatus
    priority: TaskPriority
    createdAt: string
    deadline?: string
    userId: string
    attachment?: {
        name: string
        type: string
        size: number
        data: string // base64
    }
}

// Типы для чата
export interface ChatMessage {
    id: string
    text: string
    rating?: number
    timestamp: string
    userId: string
}

// Типы для фильтров
export interface TaskFilters {
    status?: TaskStatus
    priority?: TaskPriority
    search?: string
}

// Типы для сортировки
export type SortField = 'createdAt' | 'deadline' | 'priority'
export type SortOrder = 'asc' | 'desc'

export interface TaskSort {
    field: SortField
    order: SortOrder
}
