import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Scrolls to top of the page on every route change.
 * Prevents the browser from preserving scroll position across routes.
 *
 * Jika navigasi berasal dari navbar (location.state.scrollTo),
 * biarkan WelcomePage yang menangani scroll ke section tujuan.
 */
export default function ScrollToTop() {
  const { pathname, hash, state } = useLocation() as { pathname: string; hash: string; state: Record<string, unknown> | null }

  useEffect(() => {
    // Jika navigasi dari detail page ke section landing — jangan scroll to top
    if (state && 'scrollTo' in state) return
    // Jika URL memiliki hash — jangan scroll to top
    if (hash) return

    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash, state])

  return null
}
