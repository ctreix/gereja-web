import type { HTMLAttributes } from 'react'

/**
 * LoadingSkeleton — placeholder shimmer untuk data yang belum dimuat.
 * Gunakan di dalam section saat `loading === true`.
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

/**
 * Skeleton untuk jadwal ibadah cards (2 kolom).
 */
export function ScheduleSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-72 mb-16" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex gap-5 p-7 rounded-2xl bg-white border border-ivory-200">
            <SkeletonBlock className="w-16 h-16 shrink-0" />
            <div className="flex-1 space-y-3">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-5 w-full" />
              <SkeletonBlock className="h-3 w-48" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Skeleton untuk grid komisi (4 kolom).
 */
export function MinistrySkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-56 mb-16" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="rounded-3xl" style={{ aspectRatio: '3/4' }} />
        ))}
      </div>
    </div>
  )
}

/**
 * Skeleton untuk berita section (featured + side list).
 */
export function NewsSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-56 mb-16" />
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <SkeletonBlock className="md:col-span-7 rounded-3xl" style={{ minHeight: 460 }} />
        <div className="md:col-span-5 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonBlock key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Skeleton untuk renungan (3 kolom).
 */
export function RenunganSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-56 mb-16" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-80 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

/**
 * Skeleton untuk galeri (bento grid).
 */
export function GallerySkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 sm:px-12">
      <SkeletonBlock className="h-12 w-56 mb-16" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" style={{ gridAutoRows: '216px' }}>
        <SkeletonBlock className="col-span-2 row-span-2 rounded-3xl" />
        <SkeletonBlock className="rounded-2xl" />
        <SkeletonBlock className="rounded-2xl" />
        <SkeletonBlock className="col-span-2 rounded-2xl" />
      </div>
    </div>
  )
}
