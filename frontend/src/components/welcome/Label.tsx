import type { ReactNode } from 'react'

export default function Label({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <div
      className={`section-label mb-6 ${light ? 'text-gold-400' : 'text-gold-600'}`}
    >
      {children}
    </div>
  )
}
