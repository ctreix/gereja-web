import { useEffect } from 'react'

/**
 * useRefetchOnFocus — refetch diam-diam saat tab/window kembali aktif.
 *
 * Halaman publik hanya mengambil data saat mount; perubahan yang dibuat di
 * panel admin (tab/window lain) tidak tampil sampai reload manual. Hook ini
 * memicu `refetch` saat tab kembali terlihat / window mendapat focus.
 *
 * Aturan pakai:
 * - Berikan callback yang STABIL (useCallback) dan memanggil loader dengan
 *   mode background/tenang agar data lama tetap tampil (tanpa skeleton).
 * - Hook menangani debounce (visibilitychange + focus sering terpicu
 *   berbarengan saat pindah tab), guard tab tersembunyi, dan pembersihan
 *   listener + timer saat unmount (aman StrictMode).
 */
export function useRefetchOnFocus(refetch: () => void) {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const schedule = () => {
      // Jangan refetch saat tab tersembunyi (visibilitychange bisa dua arah).
      if (document.visibilityState !== 'visible') return
      window.clearTimeout(timer)
      timer = window.setTimeout(refetch, 250)
    }

    document.addEventListener('visibilitychange', schedule)
    window.addEventListener('focus', schedule)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', schedule)
      window.removeEventListener('focus', schedule)
    }
  }, [refetch])
}
