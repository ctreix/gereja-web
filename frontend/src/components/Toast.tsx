import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react'

// ─── Types ──────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: number
  message: string
  type: ToastType
}

interface ToastContextType {
  toast: (message: string, type?: ToastType) => void
  success: (message: string) => void
  error: (message: string) => void
  info: (message: string) => void
  warning: (message: string) => void
}

// ─── Context ────────────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextType | null>(null)

let nextId = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = ++nextId
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, 4000)
  }, [])

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  const toast = useCallback((message: string, type: ToastType = 'info') => addToast(message, type), [addToast])
  const success = useCallback((message: string) => addToast(message, 'success'), [addToast])
  const error = useCallback((message: string) => addToast(message, 'error'), [addToast])
  const info = useCallback((message: string) => addToast(message, 'info'), [addToast])
  const warning = useCallback((message: string) => addToast(message, 'warning'), [addToast])

  const typeStyles: Record<ToastType, string> = {
    success: 'bg-emerald-600 border-emerald-400 text-white',
    error: 'bg-red-600 border-red-400 text-white',
    info: 'bg-indigo-600 border-indigo-400 text-white',
    warning: 'bg-amber-600 border-amber-400 text-white',
  }

  const typeIcons: Record<ToastType, ReactNode> = {
    success: <CheckCircle2 size={20} className="shrink-0" />,
    error: <XCircle size={20} className="shrink-0" />,
    info: <Info size={20} className="shrink-0" />,
    warning: <AlertTriangle size={20} className="shrink-0" />,
  }

  return (
    <ToastContext.Provider value={{ toast, success, error, info, warning }}>
      {children}

      {/* Toast Container */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 max-w-sm pointer-events-none">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-5 py-4 rounded-2xl border shadow-2xl shadow-black/30 animate-[slideInRight_0.3s_ease-out] cursor-pointer ${typeStyles[t.type]}`}
            onClick={() => removeToast(t.id)}
            role="alert"
          >
            <span className="flex-shrink-0">{typeIcons[t.type]}</span>
            <p className="text-sm font-medium leading-snug flex-1">{t.message}</p>
            <button
              onClick={(e) => { e.stopPropagation(); removeToast(t.id) }}
              className="text-white/70 hover:text-white transition flex-shrink-0 ml-1"
              aria-label="Tutup"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useToast(): ToastContextType {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}
