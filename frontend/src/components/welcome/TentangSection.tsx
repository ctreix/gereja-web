import { SectionHeader } from './SharedSections'

const TENTANG = {
  sejarah: `Gereja DSCM Batu berdiri pada tahun 1985 di kota Batu, Jawa Timur, berawal dari persekutuan doa kecil yang diadakan di rumah-rumah jemaat. Seiring berjalannya waktu, persekutuan ini berkembang menjadi gereja lokal yang kuat dan dinamis, melayani ribuan jiwa di kota Batu dan sekitarnya. Dengan iman yang teguh dan kasih yang tulus, kami terus bertumbuh bersama sebagai satu keluarga Tuhan.`,
  visi: `Menjadi gereja yang sehat, bertumbuh, dan berdampak bagi kota Batu dan seluruh Indonesia, memuliakan Tuhan melalui penyembahan yang sejati, persekutuan yang erat, penginjilan yang bersemangat, dan pelayanan kasih kepada masyarakat.`,
  misi: [
    'Memuliakan Tuhan dalam setiap aspek kehidupan jemaat.',
    'Mendewasakan jemaat melalui pengajaran Firman Tuhan yang benar dan mendalam.',
    'Membangun persekutuan yang hangat, saling peduli, dan penuh kasih.',
    'Menjangkau jiwa-jiwa yang terhilang melalui penginjilan dan misi.',
    'Melayani masyarakat kota Batu dengan kasih nyata melalui program sosial.',
  ],
}

export default function TentangSection() {
  return (
    <section id="tentang" className="relative z-10 py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <SectionHeader label="Tentang Kami" title="Mengenal Gereja DSCM Batu" subtitle="Berdiri sejak 1985, kami adalah keluarga iman yang terus bertumbuh dan berdampak." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          <div className="lg:col-span-3 glass p-8">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-2xl">📜</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Sejarah Singkat</h3>
                <p className="text-slate-300 leading-relaxed text-base">{TENTANG.sejarah}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass p-8">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-2xl">🌟</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Visi</h3>
                <p className="text-slate-300 leading-relaxed">{TENTANG.visi}</p>
              </div>
            </div>
          </div>
          <div className="glass p-8">
            <div className="flex items-start gap-5">
              <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-2xl">🎯</div>
              <div>
                <h3 className="text-xl font-bold text-white mb-3">Misi</h3>
                <ul className="space-y-2.5">
                  {TENTANG.misi.map((m, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-300">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0 mt-0.5">{i + 1}</span>
                      <span className="leading-relaxed">{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
