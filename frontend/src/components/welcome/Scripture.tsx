import FadeUp from './FadeUp'

export default function Scripture() {
  return (
    <section className="py-28 md:py-36 bg-ink-950 text-white relative overflow-hidden">
      {/* Warm radial atmosphere */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 65% 90% at 50% 50%, rgba(202,145,24,0.07) 0%, transparent 70%)',
        }}
      />
      {/* Faint pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(237,188,34,0.04) 1px, transparent 1px)',
          backgroundSize: '38px 38px',
        }}
      />

      <FadeUp className="max-w-4xl mx-auto px-6 sm:px-12 text-center relative z-10">
        <div className="sacred-divider mb-12">✦ Firman Tuhan ✦</div>

        <blockquote
          className="font-display italic text-white/88 leading-[1.22] tracking-[-0.01em] mb-10"
          style={{ fontSize: 'clamp(1.7rem, 4.5vw, 3.2rem)' }}
        >
          &ldquo;Akulah pokok anggur dan kamulah ranting-rantingnya. Barangsiapa
          tinggal di dalam Aku dan Aku di dalam dia, ia berbuah banyak, sebab di
          luar Aku kamu tidak dapat berbuat apa-apa.&rdquo;
        </blockquote>

        <div className="sacred-divider" style={{ maxWidth: 240, margin: '0 auto 20px' }}>
          <cite className="not-italic font-sans text-gold-400 text-[11px] tracking-[0.38em] uppercase font-bold">
            Yohanes 15 : 5
          </cite>
        </div>
      </FadeUp>
    </section>
  )
}
