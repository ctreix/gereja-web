export function SectionHeader({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center mb-12">
      <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">{label}</span>
      <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">{title}</h2>
      {subtitle && <p className="text-slate-400 text-base sm:text-lg mt-3 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>}
    </div>
  )
}

export function SectionLoading() {
  return (
    <div className="flex justify-center py-12">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export function SectionEmpty({ message, icon }: { message: string; icon?: string }) {
  return (
    <div className="glass p-12 text-center">
      <p className="text-5xl mb-4">{icon || '📭'}</p>
      <p className="text-slate-400 font-medium text-lg">{message}</p>
      <p className="text-slate-600 text-sm mt-2">Data akan tampil di sini setelah ditambahkan oleh pengurus gereja.</p>
    </div>
  )
}
