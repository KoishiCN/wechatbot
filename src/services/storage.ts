import { ExportPayload } from '../types'

const STORAGE_KEY = 'worldtree-demo-v4'

const throttle = <Args extends unknown[]>(fn: (...args: Args) => void, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  return (...args: Args) => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    timeoutId = setTimeout(() => fn(...args), delay)
  }
}

export const saveToStorage = throttle((payload: ExportPayload) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch (error) {
    console.warn('Failed to save to localStorage:', error)
  }
}, 500)

export const loadFromStorage = (): ExportPayload | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return null
    
    const parsed = JSON.parse(data)
    if (parsed && parsed.version === 'worldtree-demo-v4@1') {
      return parsed
    }
    return null
  } catch (error) {
    console.warn('Failed to load from localStorage:', error)
    return null
  }
}

export const clearStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    console.warn('Failed to clear localStorage:', error)
  }
}
