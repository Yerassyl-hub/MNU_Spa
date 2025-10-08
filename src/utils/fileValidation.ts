// Утилиты для валидации файлов

export interface FileValidationResult {
    isValid: boolean
    error?: string
}

export function validateFile(file: File): FileValidationResult {
    // Проверка типа файла
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
        return {
            isValid: false,
            error: 'Разрешены только изображения (JPEG, PNG, GIF) и PDF файлы'
        }
    }

    // Проверка размера файла (максимум 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
        return {
            isValid: false,
            error: 'Размер файла не должен превышать 5MB'
        }
    }

    return { isValid: true }
}

export function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
            const result = reader.result as string
            // Убираем префикс data:type/subtype;base64,
            const base64 = result.split(',')[1]
            resolve(base64)
        }
        reader.onerror = reject
        reader.readAsDataURL(file)
    })
}
