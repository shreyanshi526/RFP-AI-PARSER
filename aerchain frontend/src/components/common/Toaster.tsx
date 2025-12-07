import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

export interface Toast {
  id: string
  message: string
  type?: 'success' | 'error' | 'info' | 'warning'
  duration?: number
}

let toastId = 0
const toasts: Toast[] = []
const listeners: Array<() => void> = []

export function addToast(toast: Omit<Toast, 'id'>) {
  const id = `toast-${toastId++}`
  const newToast: Toast = { ...toast, id }
  toasts.push(newToast)
  listeners.forEach((listener) => listener())

  if (toast.duration !== 0) {
    setTimeout(() => {
      removeToast(id)
    }, toast.duration || 3000)
  }

  return id
}

export function removeToast(id: string) {
  const index = toasts.findIndex((t) => t.id === id)
  if (index > -1) {
    toasts.splice(index, 1)
    listeners.forEach((listener) => listener())
  }
}

export function useToasts() {
  const [, setState] = useState(0)

  useEffect(() => {
    const listener = () => setState((s) => s + 1)
    listeners.push(listener)
    return () => {
      const index = listeners.indexOf(listener)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return toasts
}

export function Toaster() {
  const toasts = useToasts()

  if (toasts.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'min-w-[300px] rounded-lg border p-4 shadow-lg',
            {
              'bg-green-50 border-green-200 text-green-800': toast.type === 'success',
              'bg-red-50 border-red-200 text-red-800': toast.type === 'error',
              'bg-blue-50 border-blue-200 text-blue-800': toast.type === 'info',
              'bg-yellow-50 border-yellow-200 text-yellow-800': toast.type === 'warning',
              'bg-background border-border': !toast.type,
            }
          )}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{toast.message}</p>
            <button
              onClick={() => removeToast(toast.id)}
              className="ml-4 text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

export function useToast() {
  return {
    toast: (message: string, type?: Toast['type']) => {
      addToast({ message, type })
    },
    success: (message: string) => addToast({ message, type: 'success' }),
    error: (message: string) => addToast({ message, type: 'error' }),
    info: (message: string) => addToast({ message, type: 'info' }),
    warning: (message: string) => addToast({ message, type: 'warning' }),
  }
}

