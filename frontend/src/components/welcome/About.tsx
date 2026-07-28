import { type MouseEvent } from 'react'
import { Quote } from 'lucide-react'
import { ArrowRight } from 'lucide-react'
import FadeUp from './FadeUp'
import Label from './Label'
import { scrollToSection } from '@/lib/utils'

interface AboutProps {
  settings?: {
    tahun_berdiri?: string
    jumlah_jemaat?: string
    jumlah_komisi?: string
    tentang_gereja?: string
    deskripsi_singkat?: string
  } | null
}

export default function About({ settings }: AboutProps) {
  return (
    <section id="tentang" className="py-36 md:py-48 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-12">

        {/* Stats — clean grid */}
        <FadeUp className="mb-28">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 bg-ivory-200 rounded-3xl overflow-hidden">
            {[
              { num: settings?.tahun_berdiri || '1998', label: 'Tahun Berdiri' },
              { num: `${new Date().getFullYear() - parseInt(settings?.tahun_berdiri || '1998')}+`, label: 'Tahun Melayani' },
              { num: settings?.jumlah_jemaat || '1.000+', label: 'Jemaat Aktif' },
              { num: settings?.jumlah_komisi || '6', label: 'Komisi Pelayanan' },
            ].map((s, i) => (
              <div key={i} className="bg-white text-center py-12 px-8 border-r border-b border-ivory-200 last:border-r-0">
                <div
                  className="font-display font-bold gold-text leading-none mb-3"
                  style={{ fontSize: 'clamp(2.4rem, 5vw, 3.8rem)' }}
                >
                  {s.num}
                </div>
                <div className="font-sans text-ink-400 text-[10.5px] tracking-[0.2em] uppercase font-semibold">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </FadeUp>

        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-32 items-center">

          {/* Image */}
          <FadeUp>
            <div className="relative">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(18,18,17,0.14)]">
                <img
                  src="/assets/about.png"
                  alt="Gereja DSCM Batu"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>

              {/* Floating quote */}
              <div className="absolute -bottom-8 -right-4 sm:-right-10 bg-ink-950 text-white rounded-2xl p-6 shadow-2xl max-w-[240px]">
                <Quote size={20} className="text-gold-500 mb-3" />
                <p className="font-display italic text-sm leading-relaxed text-white/82">
                  &ldquo;Berakar dalam firman, bertumbuh dalam kasih Kristus.&rdquo;
                </p>
                <div className="mt-4 pt-3 border-t border-white/8 font-sans text-gold-400 text-[10px] tracking-[0.25em] uppercase font-semibold">
                  Pendeta DSCM Batu
                </div>
              </div>

              {/* Dot-grid decor */}
              <div
                className="absolute -top-10 -left-10 w-36 h-36 -z-10"
                style={{
                  backgroundImage: 'radial-gradient(circle, rgba(202,145,24,0.22) 1.5px, transparent 1.5px)',
                  backgroundSize: '14px 14px',
                }}
              />
            </div>
          </FadeUp>

          {/* Text */}
          <FadeUp delay={0.2}>
            <Label>Tentang Gereja DSCM Batu</Label>
            <h2
              className="font-display font-bold text-ink-950 leading-[1.08] tracking-[-0.01em] mb-8"
              style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)' }}
            >
              Komunitas yang Berakar
              <br />pada{' '}
              <em className="italic gold-text not-italic">Kasih &amp; Kebenaran</em>
            </h2>

            <p className="font-sans text-ink-500 text-[1.05rem] leading-[1.85] mb-5">
              Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu
              mengalami kehadiran Tuhan Yesus Kristus secara nyata dalam kehidupan
              sehari-hari, keluarga, dan pekerjaan.
            </p>
            <p className="font-sans text-ink-500 text-base leading-[1.85] mb-12">
              Selama lebih dari dua dekade, kami setia mendampingi pertumbuhan rohani
              setiap individu dan keluarga — dari generasi anak-anak hingga para lansia.
            </p>

            {/* Visi / Misi */}
            <div className="space-y-4 mb-12">
              {[
                { n: '01', title: 'Visi', text: 'Menjadi jemaat yang memuliakan Tuhan dan membawa damai sejahtera bagi Kota Batu.' },
                { n: '02', title: 'Misi', text: 'Membangun ibadah autentik, persekutuan yang saling menopang, dan generasi yang berdampak.' },
                { n: '03', title: 'Nilai', text: 'Iman teguh, kasih tanpa syarat, kebenaran firman, dan kepedulian nyata.' },
              ].map(v => (
                <div key={v.n} className="flex gap-5 p-5 rounded-2xl hover:bg-ivory-100 transition-colors cursor-default">
                  <div className="font-display text-gold-500 font-bold text-2xl shrink-0 leading-none mt-0.5">
                    {v.n}
                  </div>
                  <div>
                    <div className="font-display font-semibold text-ink-950 text-lg mb-1">{v.title}</div>
                    <div className="font-sans text-ink-500 text-sm leading-relaxed">{v.text}</div>
                  </div>
                </div>
              ))}
            </div>

            <a href="#jadwal" onClick={(e: MouseEvent<HTMLAnchorElement>) => scrollToSection(e, 'jadwal')} className="btn-primary">
              Lihat Jadwal Ibadah <ArrowRight size={15} />
            </a>
          </FadeUp>
        </div>
      </div>
    </section>
  )
}
