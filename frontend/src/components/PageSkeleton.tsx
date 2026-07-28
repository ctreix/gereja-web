import type { HTMLAttributes } from 'react'

/**
 * SkeletonBlock — pulsing placeholder untuk data yang belum dimuat.
 * Gunakan di semua halaman untuk loading state.
 */
export function SkeletonBlock({ className = '', style, ...rest }: HTMLAttributes<HTMLDivElement> & { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl bg-ivory-200/60 ${className}`}
      style={{ animationDuration: '1.8s', ...style }}
      {...rest}
    />
  )
}

/** Skeleton: halaman grid (galeri, berita, komisi, renungan) */
export function GridPageSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 pb-16">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="bg-white border border-ivory-200 rounded-2xl overflow-hidden">
            <SkeletonBlock className="w-full" style={{ aspectRatio: '4/3' }} />
            <div className="p-5 space-y-3">
              <SkeletonBlock className="h-5 w-3/4" />
              <SkeletonBlock className="h-3 w-1/2" />
              <SkeletonBlock className="h-3 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Skeleton: halaman detail (berita, komisi) */
export function DetailPageSkeleton() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-6">
      <div className="max-w-3xl w-full space-y-6">
        <SkeletonBlock className="h-8 w-24" />
        <SkeletonBlock className="h-10 w-full" />
        <SkeletonBlock className="h-4 w-2/3" />
        <SkeletonBlock className="h-64 w-full rounded-3xl" />
        <div className="space-y-3">
          <SkeletonBlock className="h-4 w-full" />
          <SkeletonBlock className="h-4 w-5/6" />
          <SkeletonBlock className="h-4 w-4/5" />
          <SkeletonBlock className="h-4 w-3/4" />
        </div>
      </div>
    </div>
  )
}

/** Skeleton: halaman jadwal */
export function JadwalPageSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 pb-16">
      <div className="space-y-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-white border border-ivory-200 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-ivory-100">
              <SkeletonBlock className="h-6 w-40" />
            </div>
            <div className="divide-y divide-ivory-100">
              {Array.from({ length: 2 }).map((_, j) => (
                <div key={j} className="p-5 flex gap-5">
                  <SkeletonBlock className="w-16 h-16 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-4 w-32" />
                    <SkeletonBlock className="h-4 w-48" />
                    <SkeletonBlock className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Skeleton: halaman laporan keuangan (tabel) */
export function TablePageSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12 pb-16">
      <div className="bg-white border border-ivory-200 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-ivory-100">
          <SkeletonBlock className="h-8 w-56" />
        </div>
        <div className="divide-y divide-ivory-100">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="p-5 flex gap-5">
              <SkeletonBlock className="h-5 flex-1" />
              <SkeletonBlock className="h-5 w-24" />
              <SkeletonBlock className="h-5 w-24" />
              <SkeletonBlock className="h-5 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Fallback image handler — ganti src dengan emoji placeholder jika gambar gagal dimuat */
export function imgErrorHandler(e: React.SyntheticEvent<HTMLImageElement, Event>) {
  const target = e.currentTarget
  target.style.display = 'none'
  // Show fallback icon if parent has relative positioning
  const parent = target.parentElement
  if (parent && !parent.querySelector('.img-fallback')) {
    const fallback = document.createElement('div')
    fallback.className = 'img-fallback absolute inset-0 flex items-center justify-center'
    fallback.innerHTML = '<span style="font-size:2rem;opacity:0.2">🖼️</span>'
    parent.appendChild(fallback)
  }
}
