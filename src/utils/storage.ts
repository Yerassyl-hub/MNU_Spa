// Утилиты для работы с localStorage

export const STORAGE_KEYS = {
    USERS: 'mnu_users',
    CURRENT_USER: 'mnu_current_user',
    TASKS: 'mnu_tasks',
    CHAT_MESSAGES: 'mnu_chat_messages'
} as const

export function saveToStorage<T>(key: string, data: T): void {
    try {
        localStorage.setItem(key, JSON.stringify(data))
    } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error)
    }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
    try {
        const item = localStorage.getItem(key)
        return item ? JSON.parse(item) : defaultValue
    } catch (error) {
        console.error('Ошибка загрузки из localStorage:', error)
        return defaultValue
    }
}

export function removeFromStorage(key: string): void {
    try {
        localStorage.removeItem(key)
    } catch (error) {
        console.error('Ошибка удаления из localStorage:', error)
    }
}
