import { type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import PublicNavbar from '@/components/PublicNavbar'
import PublicFooter from '@/components/PublicFooter'
import { InformasiGerejaProvider } from '@/contexts/InformasiGerejaContext'

/** Tinggi navbar dalam px — digunakan untuk offset konten di halaman non-landing */
const NAVBAR_HEIGHT = 64

interface PublicLayoutProps {
  children: ReactNode
  className?: string
  /** Hides the sticky navbar when true (e.g. for full-screen pages) */
  hideNav?: boolean
  /** Hides the footer when true (e.g. for full-screen pages) */
  hideFooter?: boolean
}

export default function PublicLayout({ children, className = '', hideNav = false, hideFooter = false }: PublicLayoutProps) {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  return (
    <InformasiGerejaProvider>
      <div className="min-h-screen bg-ivory-100 text-ink-900 flex flex-col font-sans">
        {!hideNav && <PublicNavbar />}
        <main
          className={`relative z-10 flex-1 ${!hideNav && !isLanding ? 'pt-16' : ''} ${className}`}
        >
          {children}
        </main>
        {!hideFooter && <PublicFooter />}
      </div>
    </InformasiGerejaProvider>
  )
}
