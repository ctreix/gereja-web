import { useState } from 'react'

/**
 * Persistent state hook backed by localStorage.
 * Drop-in replacement for useState that auto-syncs to localStorage.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? (JSON.parse(item) as T) : initialValue
    } catch {
      return initialValue
    }
  })

  const setValue = (value: T | ((prev: T) => T)) => {
    try {
      const next =
        typeof value === 'function'
          ? (value as (prev: T) => T)(storedValue)
          : value
      setStoredValue(next)
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch (error) {
      console.error('LocalStorage error:', error)
    }
  }

  return [storedValue, setValue]
}
