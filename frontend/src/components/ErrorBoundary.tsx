import { Component, type ReactNode, type ErrorInfo } from 'react'
import { AlertTriangle } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-8 bg-slate-950">
          <div className="glass max-w-lg w-full p-8 text-center">
            <AlertTriangle size={56} className="mx-auto mb-6 text-amber-400" />
            <h1 className="text-2xl font-bold text-white mb-3">Terjadi Kesalahan</h1>
            <p className="text-slate-400 text-base mb-6 leading-relaxed">
              Maaf, terjadi kesalahan yang tidak terduga. Silakan muat ulang halaman atau coba lagi nanti.
            </p>
            <div className="bg-slate-800/50 rounded-xl p-4 mb-6 text-left overflow-auto max-h-32">
              <p className="text-red-400 text-xs font-mono break-all">
                {this.state.error?.message || 'Unknown error'}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => window.location.reload()}
                className="flex-1 py-3 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition"
              >
                Muat Ulang Halaman
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="flex-1 py-3 px-5 rounded-xl border border-slate-600 hover:border-slate-500 text-slate-300 hover:text-white font-semibold transition"
              >
                Ke Halaman Utama
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
