interface HeroSectionProps {
  onScrollToJadwal: () => void
  onScrollToLokasi: () => void
}

export default function HeroSection({ onScrollToJadwal, onScrollToLokasi }: HeroSectionProps) {
  return (
    <section id="home" className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950/70 to-slate-950" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[700px] h-[700px] rounded-full border border-indigo-500/10 absolute animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="w-[550px] h-[550px] rounded-full border border-indigo-500/8 absolute animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="w-[400px] h-[400px] rounded-full border border-indigo-500/10 absolute animate-pulse" style={{ animationDuration: '8s' }} />
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.04]">
          <svg viewBox="0 0 200 200" className="w-[500px] h-[500px]" fill="white">
            <rect x="85" y="20" width="30" height="160" rx="6" /><rect x="30" y="75" width="140" height="30" rx="6" />
          </svg>
        </div>
      </div>
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
            <svg viewBox="0 0 40 40" className="w-12 h-12" fill="none"><rect x="17" y="4" width="6" height="32" rx="3" fill="white" fillOpacity="0.95" /><rect x="6" y="13" width="28" height="6" rx="3" fill="white" fillOpacity="0.95" /></svg>
          </div>
        </div>
        <span className="inline-block px-5 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-semibold uppercase tracking-widest mb-6">Selamat Datang</span>
        <h1 className="text-5xl sm:text-7xl font-extrabold text-white tracking-tight leading-none mb-4">
          Welcome to{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">DSCM Batu</span>
        </h1>
        <p className="text-slate-300 text-xl sm:text-2xl font-light max-w-2xl mx-auto leading-relaxed mb-10">
          Mari bergabung bersama keluarga besar kami dalam penyembahan, kasih, dan persekutuan yang menghidupkan.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={onScrollToJadwal} className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg transition-all duration-200 shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/40 hover:-translate-y-0.5 flex items-center justify-center gap-3 cursor-pointer">
            <span className="text-xl">📅</span> Jadwal Ibadah
          </button>
          <button onClick={onScrollToLokasi} className="w-full sm:w-auto px-8 py-4 rounded-2xl border-2 border-slate-600 hover:border-indigo-500 text-white font-bold text-lg transition-all duration-200 hover:bg-indigo-500/10 hover:-translate-y-0.5 flex items-center justify-center gap-3 cursor-pointer">
            <span className="text-xl">📍</span> Lokasi Kami
          </button>
        </div>
        <div className="mt-16 flex justify-center">
          <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-1.5">
            <div className="w-1.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  )
}
