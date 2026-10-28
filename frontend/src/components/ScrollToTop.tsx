import { useLayoutEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { NAVBAR_HEIGHT, scrollToSectionEl } from '@/lib/utils'

/**
 * Scroll handler pada setiap route change — ZERO DELAY, ZERO FLICKER.
 *
 * Aturan:
 * 1. Jika navigasi membawa `state.scrollTo` → scroll ke section SEBELUM paint.
 * 2. Jika URL memiliki hash → biarkan browser handle.
 * 3. Lainnya → scroll ke atas halaman.
 *
 * Race condition yang diperbaiki:
 *
 * [sebelumnya] requestAnimationFrame di dalam useLayoutEffect:
 *    useLayoutEffect fires synchronously setelah DOM commit, TAPI
 *    requestAnimationFrame menunda eksekusi KE NEXT FRAME (~16ms).
 *    Browser sempat paint di posisi (0,0), lalu scroll ke section.
 *    → FLICKER terlihat + DELAY ~16-32ms.
 *
 * [sekarang] Langsung scroll di useLayoutEffect:
 *    DOM sudah siap (semua section element sudah ter-render).
 *    Browser BELUM paint. Scroll position di-set SEBELUM frame pertama.
 *    → ZERO FLICKER, ZERO DELAY.
 *
 * [sebelumnya] Tidak ada guard:
 *    Saat komponen re-render (misal API fetch selesai), state.scrollTo masih ada.
 *    ScrollToTop fire lagi → smooth scroll terinterupsi → JANK.
 *
 * [sekarang] useRef `handledRef`:
 *    Scroll hanya terjadi SEKALI per scrollTarget. Re-render diabaikan.
 *    Juga mencegah bug StrictMode double-invocation.
 */
export default function ScrollToTop() {
  const { pathname, hash, state } = useLocation() as {
    pathname: string
    hash: string
    state: Record<string, unknown> | null
  }

  // Guard: scroll hanya SEKALI per scrollTarget
  const handledRef = useRef<string | null>(null)

  // Ekstrak scrollTarget di RENDER, bukan di effect — biar dependency comparison akurat
  const scrollTarget =
    state && 'scrollTo' in state ? (state as { scrollTo: string }).scrollTo : null

  useLayoutEffect(() => {
    // ── Prioritas 1: Scroll ke section dari state ────────────────────────
    if (scrollTarget && typeof scrollTarget === 'string') {
      // SUDAH di-handle → skip (cegah duplicate scroll + StrictMode double-invoke)
      if (handledRef.current === scrollTarget) return

      handledRef.current = scrollTarget

      // Scroll LANGSUNG di useLayoutEffect:
      // - DOM sudah selesai di-render oleh React
      // - Browser BELUM melakukan paint
      // - Scroll position akan menjadi bagian dari frame pertama
      scrollToSectionEl(scrollTarget)

      // Perbaikan 2026-10-28: section di atas target (berita, jadwal, event, …)
      // memuat data SETELAH scroll awal → halaman memanjang & target bergeser.
      // Selama 4 detik, sejajarkan ulang setiap kali tinggi halaman berubah;
      // berhenti segera bila pengguna mulai menggulir sendiri.
      const target = scrollTarget
      let selesai = false
      const sejajarkan = () => {
        if (selesai) return
        const el = document.getElementById(target)
        if (!el) return
        const top = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEIGHT
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' as ScrollBehavior })
      }
      const ro = new ResizeObserver(sejajarkan)
      ro.observe(document.body)
      const berhenti = () => {
        if (selesai) return
        selesai = true
        ro.disconnect()
        clearTimeout(batas)
        ;['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => window.removeEventListener(ev, berhenti))
      }
      const batas = setTimeout(berhenti, 4000)
      ;['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(ev => window.addEventListener(ev, berhenti, { passive: true }))
      // Sengaja TANPA cleanup: StrictMode memanggil cleanup lalu effect kedua di-skip
      // oleh handledRef → penyelarasan batal. Batas waktu 4 detik sudah cukup.
      return
    }

    // ── Prioritas 2: Reset guard untuk navigasi normal ───────────────────
    handledRef.current = null

    // Hash URL — biarkan browser handle anchor scroll
    if (hash) return

    // ── Prioritas 3: Route change normal → scroll ke atas ────────────────
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash, scrollTarget])

  return null
}
