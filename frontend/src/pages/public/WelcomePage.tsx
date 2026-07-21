import { useEffect, useState, useRef } from 'react'
import PublicLayout from '@/components/PublicLayout'
import { useAuth } from '@/contexts/AuthContext'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import api from '@/lib/api'
import type { JadwalIbadah } from '@/types'


// ─── Data Statis ─────────────────────────────────────────────────────────────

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

const KOMISI = [
  {
    id: 1,
    nama: 'Komisi Pemuda',
    icon: '🔥',
    warna: 'from-orange-500/20 to-red-500/20',
    border: 'border-orange-500/30',
    badge: 'bg-orange-500/20 text-orange-300',
    deskripsi: 'Persekutuan generasi muda usia 17–35 tahun yang bertumbuh dalam iman dan berdampak bagi bangsa.',
    profil: 'Komisi Pemuda DSCM Batu adalah wadah bagi generasi muda untuk bertumbuh dalam iman kepercayaan, mengembangkan potensi diri, dan bersama-sama melayani Tuhan dengan penuh semangat.',
    jadwal: [
      { hari: 'Jumat', jam: '18:30', nama: 'Ibadah Pemuda Mingguan' },
      { hari: 'Sabtu', jam: '09:00', nama: 'Cell Group Pemuda' },
    ],
    galeri: ['🎵', '🙌', '✝️', '🎉'],
    kegiatan: ['Youth Camp Tahunan', 'Bakti Sosial Pemuda', 'Music Ministry Workshop', 'Retreat Akhir Tahun'],
  },
  {
    id: 2,
    nama: 'Komisi Wanita',
    icon: '🌸',
    warna: 'from-pink-500/20 to-rose-500/20',
    border: 'border-pink-500/30',
    badge: 'bg-pink-500/20 text-pink-300',
    deskripsi: 'Persekutuan wanita yang saling menguatkan, bertumbuh dalam kasih Tuhan, dan melayani sesama.',
    profil: 'Komisi Wanita hadir untuk membangun wanita-wanita Tuhan yang kuat secara iman, sehat secara keluarga, dan berdampak di lingkungan sekitarnya melalui program-program pelayanan yang terencana.',
    jadwal: [
      { hari: 'Sabtu', jam: '09:00', nama: 'Persekutuan Wanita' },
      { hari: 'Rabu', jam: '10:00', nama: 'Doa Pagi Wanita' },
    ],
    galeri: ['🌺', '💐', '🕊️', '👑'],
    kegiatan: ['Retreat Wanita', 'Seminar Parenting', 'Pelatihan Memasak & Pelayanan', 'Program Beasiswa'],
  },
  {
    id: 3,
    nama: 'Komisi Lansia',
    icon: '🕊️',
    warna: 'from-amber-500/20 to-yellow-500/20',
    border: 'border-amber-500/30',
    badge: 'bg-amber-500/20 text-amber-300',
    deskripsi: 'Persekutuan bagi para lansia yang penuh hikmat, mendoakan gereja, dan menikmati indahnya masa tua bersama Tuhan.',
    profil: 'Komisi Lansia adalah berkat bagi gereja. Para senior yang penuh pengalaman dan hikmat ini menjadi pilar doa gereja dan teladan iman bagi generasi yang lebih muda.',
    jadwal: [
      { hari: 'Senin', jam: '09:00', nama: 'Ibadah & Persekutuan Lansia' },
      { hari: 'Kamis', jam: '09:00', nama: 'Doa Syafaat Lansia' },
    ],
    galeri: ['🌿', '📖', '🙏', '☕'],
    kegiatan: ['Kunjungan Kasih', 'Arisan Doa Lansia', 'Wisata Rohani', 'Program Kesehatan Gratis'],
  },
  {
    id: 4,
    nama: 'Komisi Anak',
    icon: '⭐',
    warna: 'from-emerald-500/20 to-teal-500/20',
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-500/20 text-emerald-300',
    deskripsi: 'Sekolah Minggu dan pelayanan anak yang menanamkan nilai-nilai iman Kristen sejak dini dengan cara yang menyenangkan.',
    profil: 'Komisi Anak DSCM Batu melayani anak-anak dari usia 0–12 tahun dengan program ibadah, kelas kreatif, dan pendidikan Alkitab yang disesuaikan dengan usia dan perkembangan mereka.',
    jadwal: [
      { hari: 'Minggu', jam: '09:00', nama: 'Sekolah Minggu' },
      { hari: 'Sabtu', jam: '15:00', nama: 'Kids Club Kreatif' },
    ],
    galeri: ['🎨', '🌈', '📚', '🎭'],
    kegiatan: ['Drama Natal', 'Kemah Anak', 'Kelas Seni & Kreativitas', 'Perayaan Hari Anak'],
  },
  {
    id: 5,
    nama: 'Tim Musik & Worship',
    icon: '🎵',
    warna: 'from-indigo-500/20 to-violet-500/20',
    border: 'border-indigo-500/30',
    badge: 'bg-indigo-500/20 text-indigo-300',
    deskripsi: 'Tim penyembahan yang memimpin jemaat dalam hadirat Tuhan melalui musik dan nyanyian pujian.',
    profil: 'Tim Musik & Worship DSCM Batu terdiri dari para musisi dan vokalis terlatih yang berdedikasi memimpin jemaat dalam pengalaman penyembahan yang otentik dan penuh kuasa.',
    jadwal: [
      { hari: 'Jumat', jam: '19:00', nama: 'Latihan Worship Band' },
      { hari: 'Sabtu', jam: '17:00', nama: 'Latihan Paduan Suara' },
    ],
    galeri: ['🎸', '🥁', '🎹', '🎤'],
    kegiatan: ['Konser Puji-Pujian', 'Workshop Musik Rohani', 'Rekaman Album', 'Pelayanan ke Panti Asuhan'],
  },
  {
    id: 6,
    nama: 'Tim Diakonia',
    icon: '❤️',
    warna: 'from-red-500/20 to-pink-500/20',
    border: 'border-red-500/30',
    badge: 'bg-red-500/20 text-red-300',
    deskripsi: 'Tim pelayanan kasih yang membantu jemaat yang membutuhkan dan menjangkau masyarakat sekitar.',
    profil: 'Tim Diakonia DSCM Batu adalah tangan kasih gereja yang nyata. Dengan penuh dedikasi, mereka melayani jemaat yang sakit, berkekurangan, dan membutuhkan bantuan, serta menjalankan program sosial kemasyarakatan.',
    jadwal: [
      { hari: 'Sabtu', jam: '08:00', nama: 'Koordinasi Pelayanan Sosial' },
      { hari: 'Rabu', jam: '18:00', nama: 'Kunjungan Jemaat Sakit' },
    ],
    galeri: ['🤝', '🍱', '💊', '🏥'],
    kegiatan: ['Bakti Sosial Bulanan', 'Beasiswa Pendidikan', 'Klinik Kesehatan Gratis', 'Dapur Kasih'],
  },
]

const BERITA = [
  {
    id: 1,
    tanggal: '20 Juli 2026',
    judul: 'Ibadah Raya HUT ke-41 Gereja DSCM Batu',
    ringkasan: 'Syukuri 41 tahun perjalanan iman bersama. Ibadah HUT akan diadakan pada Minggu, 27 Juli 2026 dengan tema "Kasih yang Tak Berkesudahan".',
    kategori: 'Pengumuman',
    warna: 'bg-indigo-500/20 text-indigo-300',
  },
  {
    id: 2,
    tanggal: '15 Juli 2026',
    judul: 'Program Beasiswa DSCM Batu 2026 Dibuka',
    ringkasan: 'Gereja DSCM Batu kembali membuka pendaftaran beasiswa pendidikan untuk anak-anak jemaat yang membutuhkan. Daftarkan diri Anda sebelum 31 Juli.',
    kategori: 'Sosial',
    warna: 'bg-emerald-500/20 text-emerald-300',
  },
  {
    id: 3,
    tanggal: '10 Juli 2026',
    judul: 'Youth Camp 2026: "Fire & Faith" Segera Hadir',
    ringkasan: 'Komisi Pemuda mengundang seluruh pemuda gereja untuk bergabung dalam Youth Camp 2026 yang akan diadakan di Kota Batu, 15–17 Agustus 2026.',
    kategori: 'Event',
    warna: 'bg-orange-500/20 text-orange-300',
  },
]

type ArtikelKategori = 'Rohani' | 'Parenting' | 'Psikologi' | 'Pendidikan' | 'Keluarga'
const ARTIKEL_KATEGORI: ArtikelKategori[] = ['Rohani', 'Parenting', 'Psikologi', 'Pendidikan', 'Keluarga']

const ARTIKEL = [
  {
    id: 1,
    judul: 'Hidup yang Berpusat pada Tuhan di Era Modern',
    penulis: 'Pdt. Samuel Wijaya',
    tanggal: '18 Juli 2026',
    kategori: 'Rohani' as ArtikelKategori,
    ringkasan: 'Di tengah hiruk-pikuk dunia modern yang penuh distraksi, bagaimana kita dapat tetap fokus dan berakar kuat dalam iman kepada Kristus? Renungkan bersama 5 prinsip hidup yang berpusat pada Tuhan.',
    emoji: '📖',
    warna: 'from-indigo-500/10 to-violet-500/10',
    border: 'border-indigo-500/20',
  },
  {
    id: 2,
    judul: 'Membesarkan Anak dengan Nilai-Nilai Kristiani',
    penulis: 'Ibu Dewi Santoso',
    tanggal: '15 Juli 2026',
    kategori: 'Parenting' as ArtikelKategori,
    ringkasan: 'Panduan praktis bagi orang tua Kristen dalam mendidik anak-anak di era digital: menjaga keseimbangan antara teknologi dan nilai-nilai Injil yang kekal.',
    emoji: '👨‍👩‍👧',
    warna: 'from-pink-500/10 to-rose-500/10',
    border: 'border-pink-500/20',
  },
  {
    id: 3,
    judul: 'Mengelola Kecemasan dengan Iman dan Sains',
    penulis: 'Ps. Hendra Gunawan, M.Psi.',
    tanggal: '12 Juli 2026',
    kategori: 'Psikologi' as ArtikelKategori,
    ringkasan: 'Kecemasan adalah tantangan nyata di masa kini. Temukan bagaimana perspektif iman dan temuan psikologi modern dapat berjalan beriringan untuk membawa ketenangan sejati.',
    emoji: '🧠',
    warna: 'from-teal-500/10 to-cyan-500/10',
    border: 'border-teal-500/20',
  },
  {
    id: 4,
    judul: 'Investasi Terbaik: Pendidikan Karakter Anak',
    penulis: 'Ibu Maria Lestari, S.Pd.',
    tanggal: '8 Juli 2026',
    kategori: 'Pendidikan' as ArtikelKategori,
    ringkasan: 'Lebih dari sekadar nilai akademik, pendidikan karakter adalah investasi kekal yang menjadikan anak-anak kita menjadi pribadi berintegritas dan berdampak bagi masyarakat.',
    emoji: '🎓',
    warna: 'from-amber-500/10 to-yellow-500/10',
    border: 'border-amber-500/20',
  },
  {
    id: 5,
    judul: '7 Kebiasaan Keluarga yang Kuat Secara Rohani',
    penulis: 'Pdt. Budi Santosa',
    tanggal: '5 Juli 2026',
    kategori: 'Keluarga' as ArtikelKategori,
    ringkasan: 'Keluarga yang kuat adalah fondasi gereja dan masyarakat. Temukan 7 kebiasaan sederhana namun berdampak besar yang dapat diterapkan dalam keluarga Anda mulai hari ini.',
    emoji: '🏡',
    warna: 'from-emerald-500/10 to-green-500/10',
    border: 'border-emerald-500/20',
  },
  {
    id: 6,
    judul: 'Doa Bersama: Tiang Penyangga Kehidupan Rohani',
    penulis: 'Pdt. Samuel Wijaya',
    tanggal: '1 Juli 2026',
    kategori: 'Rohani' as ArtikelKategori,
    ringkasan: 'Mengapa doa bersama dalam keluarga dan persekutuan memiliki kuasa yang luar biasa? Pelajari pentingnya membangun mezbah doa di rumah Anda.',
    emoji: '🙏',
    warna: 'from-indigo-500/10 to-violet-500/10',
    border: 'border-indigo-500/20',
  },
]

const GALERI = [
  { id: 1, emoji: '⛪', caption: 'Gedung Gereja DSCM Batu', bg: 'from-slate-700 to-slate-800' },
  { id: 2, emoji: '🙌', caption: 'Ibadah Raya Minggu', bg: 'from-indigo-900 to-slate-800' },
  { id: 3, emoji: '🎵', caption: 'Tim Worship & Musik', bg: 'from-violet-900 to-slate-800' },
  { id: 4, emoji: '👨‍👩‍👧‍👦', caption: 'Persekutuan Keluarga', bg: 'from-emerald-900 to-slate-800' },
  { id: 5, emoji: '⛺', caption: 'Youth Camp 2025', bg: 'from-orange-900 to-slate-800' },
  { id: 6, emoji: '🤝', caption: 'Bakti Sosial Bulanan', bg: 'from-teal-900 to-slate-800' },
  { id: 7, emoji: '🎄', caption: 'Ibadah Natal 2025', bg: 'from-red-900 to-slate-800' },
  { id: 8, emoji: '📖', caption: 'Sekolah Alkitab Jemaat', bg: 'from-amber-900 to-slate-800' },
]

const SOSMED = [
  {
    nama: 'Instagram',
    handle: '@gerejaadscmbatu',
    url: 'https://instagram.com',
    warna: 'from-pink-500 to-rose-500',
    shadow: 'shadow-pink-500/30',
    bg: 'bg-pink-500/10 border-pink-500/30 hover:border-pink-500/60',
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
      </svg>
    ),
  },
  {
    nama: 'Facebook',
    handle: 'Gereja DSCM Batu',
    url: 'https://facebook.com',
    warna: 'from-blue-500 to-blue-600',
    shadow: 'shadow-blue-500/30',
    bg: 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500/60',
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    nama: 'YouTube',
    handle: 'DSCM Batu Official',
    url: 'https://youtube.com',
    warna: 'from-red-500 to-red-600',
    shadow: 'shadow-red-500/30',
    bg: 'bg-red-500/10 border-red-500/30 hover:border-red-500/60',
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    nama: 'TikTok',
    handle: '@dscmbatu',
    url: 'https://tiktok.com',
    warna: 'from-slate-600 to-slate-700',
    shadow: 'shadow-slate-500/30',
    bg: 'bg-slate-500/10 border-slate-500/30 hover:border-slate-400/60',
    icon: (
      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    ),
  },
]

// ─── Komponen Helper ──────────────────────────────────────────────────────────

function SectionHeader({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center mb-12">
      <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-4">
        {label}
      </span>
      <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">{title}</h2>
      {subtitle && <p className="text-slate-400 text-base sm:text-lg mt-3 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>}
    </div>
  )
}

// ─── Modal Komisi ─────────────────────────────────────────────────────────────

function KomisiModal({ komisi, onClose }: { komisi: typeof KOMISI[0]; onClose: () => void }) {
  // Close on backdrop click
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <div
        className="glass w-full max-w-2xl max-h-[90vh] overflow-y-auto relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r ${komisi.warna} p-8 rounded-t-2xl border-b border-slate-700`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition"
            aria-label="Tutup"
          >
            ✕
          </button>
          <div className="text-5xl mb-3">{komisi.icon}</div>
          <h3 className="text-2xl font-extrabold text-white">{komisi.nama}</h3>
          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${komisi.badge}`}>
            Komisi & Bidang Pelayanan
          </span>
        </div>

        <div className="p-6 space-y-6">
          {/* Profil */}
          <div>
            <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-2">Profil</h4>
            <p className="text-slate-300 leading-relaxed text-base">{komisi.profil}</p>
          </div>

          <hr className="border-slate-700/50" />

          {/* Jadwal */}
          <div>
            <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Jadwal Pelayanan</h4>
            <div className="space-y-2">
              {komisi.jadwal.map((j, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                  <div className="text-center min-w-16">
                    <p className="text-xs text-slate-500">Hari</p>
                    <p className="text-sm font-semibold text-white">{j.hari}</p>
                  </div>
                  <div className="text-center min-w-14">
                    <p className="text-xs text-slate-500">Jam</p>
                    <p className="text-sm font-semibold text-indigo-400">{j.jam}</p>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{j.nama}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-700/50" />

          {/* Galeri */}
          <div>
            <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Galeri</h4>
            <div className="grid grid-cols-4 gap-3">
              {komisi.galeri.map((em, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-xl bg-gradient-to-br ${komisi.warna} border ${komisi.border} flex items-center justify-center text-3xl hover:scale-105 transition-transform`}
                >
                  {em}
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-700/50" />

          {/* Kegiatan */}
          <div>
            <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Program & Kegiatan</h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {komisi.kegiatan.map((k, i) => (
                <li key={i} className="flex items-center gap-2 text-slate-300 text-sm">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition mt-2"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Lightbox Galeri ──────────────────────────────────────────────────────────

function GaleriLightbox({ item, onClose }: { item: typeof GALERI[0]; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)' }}
      onClick={onClose}
    >
      <div className="relative max-w-lg w-full" onClick={e => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 w-9 h-9 rounded-xl bg-slate-700 hover:bg-slate-600 flex items-center justify-center text-white transition"
          aria-label="Tutup"
        >
          ✕
        </button>
        <div className={`aspect-video rounded-2xl bg-gradient-to-br ${item.bg} flex items-center justify-center text-8xl border border-slate-700`}>
          {item.emoji}
        </div>
        <p className="text-center text-white font-semibold mt-4 text-lg">{item.caption}</p>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function WelcomePage() {
  const { user } = useAuth()
  const [jadwal, setJadwal] = useState<JadwalIbadah[]>([])
  const [loadingJadwal, setLoadingJadwal] = useState(true)

  // Dynamic configurations from localStorage
  const [heroBanner] = useLocalStorage('dscm_hero_banner', {
    badge_text: 'Selamat Datang',
    judul_baris1: 'Welcome to',
    judul_aksen: 'DSCM Batu',
    subtitle: 'Mari bergabung bersama keluarga besar kami dalam penyembahan, kasih, dan persekutuan yang menghidupkan.',
    cta1_text: 'Jadwal Ibadah',
    cta2_text: 'Lokasi Kami',
  })

  const [heroVideo] = useLocalStorage('dscm_hero_video', {
    video_url: '',
    poster_url: '',
    aktif: false,
    keterangan: '',
  })

  const [socialMedia] = useLocalStorage('dscm_social_media', {
    instagram_handle: '@gerejaadscmbatu',
    instagram_url: 'https://instagram.com/gerejaadscmbatu',
    facebook_handle: 'Gereja DSCM Batu',
    facebook_url: 'https://facebook.com',
    youtube_handle: 'DSCM Batu Official',
    youtube_url: 'https://youtube.com',
    tiktok_handle: '@dscmbatu',
    tiktok_url: 'https://tiktok.com/@dscmbatu',
  })

  // Dynamic content lists (News, Articles, Gallery) with static fallbacks
  const [beritaLocal] = useLocalStorage<any[]>('dscm_berita', [])
  const [artikelLocal] = useLocalStorage<any[]>('dscm_artikel', [])
  const [galeriLocal] = useLocalStorage<any[]>('dscm_galeri', [])

  // Modal state
  const [selectedKomisi, setSelectedKomisi] = useState<typeof KOMISI[0] | null>(null)
  const [selectedGaleri, setSelectedGaleri] = useState<any | null>(null)

  // Artikel filter
  const [artikelFilter, setArtikelFilter] = useState<ArtikelKategori | 'Semua'>('Semua')

  // Refs untuk smooth scroll
  const jadwalRef = useRef<HTMLElement>(null)
  const lokasiRef = useRef<HTMLElement>(null)

  // Set Page Title for SEO
  useEffect(() => {
    document.title = 'Gereja DSCM Batu - Keluarga Allah di Kota Batu'
  }, [])

  useEffect(() => {
    api.get<JadwalIbadah[]>('/jadwal')
      .then(res => setJadwal(res.data))
      .catch(() => { })
      .finally(() => setLoadingJadwal(false))
  }, [])

  // Tutup modal dengan Escape
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedKomisi(null)
        setSelectedGaleri(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  const jadwalRaya = jadwal.filter(j => j.jenis_ibadah === 'raya')
  const jadwalHarian = jadwal.filter(j => j.jenis_ibadah === 'harian')

  // Use dynamic news if published, otherwise fallback to static
  const activeBerita = beritaLocal.filter(b => b.status === 'publish').length > 0
    ? beritaLocal.filter(b => b.status === 'publish').map(b => ({
      id: b.id,
      tanggal: new Date(b.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
      judul: b.judul,
      ringkasan: b.ringkasan,
      kategori: b.kategori,
      warna: b.kategori === 'Event' ? 'bg-orange-500/20 text-orange-300' :
        b.kategori === 'Sosial' ? 'bg-emerald-500/20 text-emerald-300' :
          b.kategori === 'Misi' ? 'bg-violet-500/20 text-violet-300' : 'bg-indigo-500/20 text-indigo-300'
    }))
    : BERITA

  // Use dynamic articles if published, otherwise fallback to static
  const rawArticles = artikelLocal.filter(a => a.status === 'publish').length > 0
    ? artikelLocal.filter(a => a.status === 'publish').map(a => ({
      id: a.id,
      judul: a.judul,
      penulis: a.penulis,
      tanggal: new Date(a.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
      kategori: a.kategori as ArtikelKategori,
      ringkasan: a.ringkasan,
      emoji: a.kategori === 'Parenting' ? '👨‍👩‍👧' :
        a.kategori === 'Psikologi' ? '🧠' :
          a.kategori === 'Pendidikan' ? '🎓' :
            a.kategori === 'Keluarga' ? '🏡' : '📖',
      warna: a.kategori === 'Parenting' ? 'from-pink-500/10 to-rose-500/10' :
        a.kategori === 'Psikologi' ? 'from-teal-500/10 to-cyan-500/10' :
          a.kategori === 'Pendidikan' ? 'from-amber-500/10 to-yellow-500/10' :
            a.kategori === 'Keluarga' ? 'from-emerald-500/10 to-green-500/10' : 'from-indigo-500/10 to-violet-500/10',
      border: a.kategori === 'Parenting' ? 'border-pink-500/20' :
        a.kategori === 'Psikologi' ? 'border-teal-500/20' :
          a.kategori === 'Pendidikan' ? 'border-amber-500/20' :
            a.kategori === 'Keluarga' ? 'border-emerald-500/20' : 'border-indigo-500/20',
    }))
    : ARTIKEL

  const filteredArtikel = artikelFilter === 'Semua'
    ? rawArticles
    : rawArticles.filter(a => a.kategori === artikelFilter)

  // Use dynamic gallery if available, otherwise fallback to static
  const activeGaleri = galeriLocal.length > 0 ? galeriLocal : GALERI

  // Build social media handles dynamically
  const sosmedList = [
    {
      nama: 'Instagram',
      handle: socialMedia.instagram_handle,
      url: socialMedia.instagram_url,
      warna: 'from-pink-500 to-rose-500',
      shadow: 'shadow-pink-500/30',
      bg: 'bg-pink-500/10 border-pink-500/30 hover:border-pink-500/60',
      icon: (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      ),
    },
    {
      nama: 'Facebook',
      handle: socialMedia.facebook_handle,
      url: socialMedia.facebook_url,
      warna: 'from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/30',
      bg: 'bg-blue-500/10 border-blue-500/30 hover:border-blue-500/60',
      icon: (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      ),
    },
    {
      nama: 'YouTube',
      handle: socialMedia.youtube_handle,
      url: socialMedia.youtube_url,
      warna: 'from-red-500 to-red-600',
      shadow: 'shadow-red-500/30',
      bg: 'bg-red-500/10 border-red-500/30 hover:border-red-500/60',
      icon: (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
          <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
    {
      nama: 'TikTok',
      handle: socialMedia.tiktok_handle,
      url: socialMedia.tiktok_url,
      warna: 'from-slate-600 to-slate-700',
      shadow: 'shadow-slate-500/30',
      bg: 'bg-slate-500/10 border-slate-500/30 hover:border-slate-400/60',
      icon: (
        <svg viewBox="0 0 24 24" className="w-7 h-7" fill="currentColor">
          <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
        </svg>
      ),
    },
  ]

  const scrollTo = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <PublicLayout>

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      {selectedKomisi && <KomisiModal komisi={selectedKomisi} onClose={() => setSelectedKomisi(null)} />}
      {selectedGaleri && <GaleriLightbox item={selectedGaleri} onClose={() => setSelectedGaleri(null)} />}

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 1 — HERO                                                    */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="home" className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
        {/* Video background if active and configured, otherwise gradient layout */}
        <div className="absolute inset-0 z-0">
          {heroVideo.aktif && heroVideo.video_url ? (
            <video
              autoPlay
              loop
              muted
              playsInline
              poster={heroVideo.poster_url || undefined}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
              aria-label={heroVideo.keterangan || "Video Latar Belakang Gereja"}
            >
              <source src={heroVideo.video_url} type="video/mp4" />
            </video>
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950/70 to-slate-950" />
          {/* Animated decorative rings */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[700px] h-[700px] rounded-full border border-indigo-500/10 absolute animate-pulse" style={{ animationDuration: '4s' }} />
            <div className="w-[550px] h-[550px] rounded-full border border-indigo-500/8 absolute animate-pulse" style={{ animationDuration: '6s' }} />
            <div className="w-[400px] h-[400px] rounded-full border border-indigo-500/10 absolute animate-pulse" style={{ animationDuration: '8s' }} />
          </div>
          {/* Large decorative cross */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.04]">
            <svg viewBox="0 0 200 200" className="w-[500px] h-[500px]" fill="white">
              <rect x="85" y="20" width="30" height="160" rx="6" />
              <rect x="30" y="75" width="140" height="30" rx="6" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
              <svg viewBox="0 0 40 40" className="w-12 h-12" fill="none">
                <rect x="17" y="4" width="6" height="32" rx="3" fill="white" fillOpacity="0.95" />
                <rect x="6" y="13" width="28" height="6" rx="3" fill="white" fillOpacity="0.95" />
              </svg>
            </div>
          </div>

          <span className="inline-block px-5 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm font-semibold uppercase tracking-widest mb-6">
            {heroBanner.badge_text || 'Selamat Datang'}
          </span>

          <h1 className="text-5xl sm:text-7xl font-extrabold text-white tracking-tight leading-none mb-4">
            {heroBanner.judul_baris1 || 'Welcome to'}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
              {heroBanner.judul_aksen || 'DSCM Batu'}
            </span>
          </h1>

          <p className="text-slate-300 text-xl sm:text-2xl font-light max-w-2xl mx-auto leading-relaxed mb-10">
            {heroBanner.subtitle || 'Mari bergabung bersama keluarga besar kami dalam penyembahan, kasih, dan persekutuan yang menghidupkan.'}
          </p>

          {/* CTA Buttons — besar & mudah diklik lansia */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => scrollTo(jadwalRef)}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-lg transition-all duration-200 shadow-2xl shadow-indigo-600/30 hover:shadow-indigo-500/40 hover:-translate-y-0.5 flex items-center justify-center gap-3 cursor-pointer"
            >
              <span className="text-xl">📅</span>
              {heroBanner.cta1_text || 'Jadwal Ibadah'}
            </button>
            <button
              onClick={() => scrollTo(lokasiRef)}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl border-2 border-slate-600 hover:border-indigo-500 text-white font-bold text-lg transition-all duration-200 hover:bg-indigo-500/10 hover:-translate-y-0.5 flex items-center justify-center gap-3 cursor-pointer"
            >
              <span className="text-xl">📍</span>
              {heroBanner.cta2_text || 'Lokasi Kami'}
            </button>
          </div>

          {/* Scroll indicator */}
          <div className="mt-16 flex justify-center">
            <div className="w-6 h-10 rounded-full border-2 border-slate-600 flex items-start justify-center p-1.5">
              <div className="w-1.5 h-2.5 rounded-full bg-indigo-400 animate-bounce" />
            </div>
          </div>
        </div>
      </section>


      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 2 — TENTANG GEREJA                                          */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="tentang" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Tentang Kami"
            title="Mengenal Gereja DSCM Batu"
            subtitle="Berdiri sejak 1985, kami adalah keluarga iman yang terus bertumbuh dan berdampak."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            {/* Sejarah */}
            <div className="lg:col-span-3 glass p-8">
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-2xl">
                  📜
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Sejarah Singkat</h3>
                  <p className="text-slate-300 leading-relaxed text-base">{TENTANG.sejarah}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visi */}
            <div className="glass p-8">
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-2xl">
                  🌟
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Visi</h3>
                  <p className="text-slate-300 leading-relaxed">{TENTANG.visi}</p>
                </div>
              </div>
            </div>

            {/* Misi */}
            <div className="glass p-8">
              <div className="flex items-start gap-5">
                <div className="w-14 h-14 flex-shrink-0 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-2xl">
                  🎯
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-3">Misi</h3>
                  <ul className="space-y-2.5">
                    {TENTANG.misi.map((m, i) => (
                      <li key={i} className="flex items-start gap-3 text-slate-300">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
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

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 3 — JADWAL IBADAH                                           */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="jadwal" ref={jadwalRef} className="relative z-10 py-24 px-6 bg-slate-900/40">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Jadwal Ibadah"
            title="Bergabunglah Bersama Kami"
            subtitle="Kami menyambut Anda di setiap ibadah dengan tangan terbuka dan hati yang penuh syukur."
          />

          {/* Static schedule cards — always visible */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
            {[
              { label: 'Ibadah Minggu Pagi', hari: 'Minggu', jam: '08:00', icon: '☀️', warna: 'from-amber-500/20 to-yellow-500/20', border: 'border-amber-500/30', badge: 'bg-amber-500/20 text-amber-300', badgeText: 'Ibadah Raya' },
              { label: 'Ibadah Minggu Sore', hari: 'Minggu', jam: '17:00', icon: '🌇', warna: 'from-orange-500/20 to-amber-500/20', border: 'border-orange-500/30', badge: 'bg-orange-500/20 text-orange-300', badgeText: 'Ibadah Raya' },
              { label: 'Doa Pagi', hari: 'Senin–Jumat', jam: '05:30', icon: '🙏', warna: 'from-indigo-500/20 to-violet-500/20', border: 'border-indigo-500/30', badge: 'bg-indigo-500/20 text-indigo-300', badgeText: 'Ibadah Harian' },
              { label: 'Ibadah Pemuda', hari: 'Jumat', jam: '18:30', icon: '🔥', warna: 'from-red-500/20 to-pink-500/20', border: 'border-red-500/30', badge: 'bg-red-500/20 text-red-300', badgeText: 'Pemuda' },
              { label: 'Persekutuan Wanita', hari: 'Sabtu', jam: '09:00', icon: '🌸', warna: 'from-pink-500/20 to-rose-500/20', border: 'border-pink-500/30', badge: 'bg-pink-500/20 text-pink-300', badgeText: 'Wanita' },
              { label: 'Ibadah Lansia', hari: 'Senin', jam: '09:00', icon: '🕊️', warna: 'from-teal-500/20 to-emerald-500/20', border: 'border-teal-500/30', badge: 'bg-teal-500/20 text-teal-300', badgeText: 'Lansia' },
            ].map((item, i) => (
              <div key={i} className={`glass p-6 bg-gradient-to-br ${item.warna} border ${item.border} hover:scale-[1.02] transition-transform duration-200`}>
                <div className="flex items-start justify-between mb-4">
                  <span className="text-3xl">{item.icon}</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.badge}`}>{item.badgeText}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3">{item.label}</h3>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-400">
                    <span>📅 Hari</span>
                    <span className="text-white font-medium">{item.hari}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>⏰ Jam</span>
                    <span className="text-white font-medium">{item.jam} WIB</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic jadwal from API if available */}
          {!loadingJadwal && jadwal.length > 0 && (
            <div>
              <p className="text-center text-slate-500 text-sm mb-6">— Jadwal Terkini dari Portal —</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...jadwalRaya, ...jadwalHarian].slice(0, 6).map(item => (
                  <div key={item.id} className="glass p-5 hover:scale-[1.01] transition-transform">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold mb-3 ${item.jenis_ibadah === 'raya' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-emerald-500/20 text-emerald-300'}`}>
                      {item.hari}
                    </span>
                    <h4 className="text-base font-bold text-white mb-3">{item.nama_ibadah}</h4>
                    <div className="space-y-1 text-sm text-slate-400">
                      <p className="flex justify-between"><span>Waktu</span><span className="text-white">{item.jam_mulai.slice(0, 5)} WIB</span></p>
                      <p className="flex justify-between"><span>Pelayan</span><span className="text-indigo-400 font-medium">{item.pendeta}</span></p>
                      <p className="flex justify-between"><span>Lokasi</span><span className="text-white">{item.lokasi}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Special Event Banner */}
          <div className="mt-8 glass p-6 bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/10 border-indigo-500/30">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              <div className="text-4xl flex-shrink-0">🎉</div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-white">Event Khusus: HUT ke-41 DSCM Batu</h3>
                <p className="text-slate-400 text-sm mt-1">Minggu, 27 Juli 2026 • 08:00 & 17:00 WIB • Gedung Utama DSCM Batu</p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex-shrink-0">
                Segera Hadir
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 4 — KOMISI & BIDANG                                         */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="komisi" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Komisi & Bidang"
            title="Pelayanan Untuk Semua"
            subtitle="Temukan komunitas pelayanan yang tepat untuk Anda. Klik pada kartu untuk mengetahui lebih lanjut."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {KOMISI.map(komisi => (
              <button
                key={komisi.id}
                onClick={() => setSelectedKomisi(komisi)}
                className={`glass text-left p-7 bg-gradient-to-br ${komisi.warna} border ${komisi.border} hover:scale-[1.03] hover:shadow-xl transition-all duration-200 cursor-pointer group`}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className="text-4xl">{komisi.icon}</div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${komisi.badge}`}>
                    Detail →
                  </span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">{komisi.nama}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{komisi.deskripsi}</p>
              </button>
            ))}
          </div>

          <p className="text-center text-slate-600 text-sm mt-8">
            ✦ Klik pada kartu untuk melihat profil, jadwal, galeri, dan program kegiatan ✦
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 5 — BERITA TERBARU                                          */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="berita" className="relative z-10 py-24 px-6 bg-slate-900/40">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Berita"
            title="Berita Terbaru Gereja"
            subtitle="Tetap terhubung dengan semua pengumuman, kegiatan, dan kabar gembira dari gereja kita."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeBerita.map(item => (
              <article key={item.id} className="glass p-6 hover:scale-[1.02] transition-transform duration-200 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${item.warna}`}>{item.kategori}</span>
                  <span className="text-slate-500 text-xs">{item.tanggal}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3 leading-snug flex-1">{item.judul}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.ringkasan}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 6 — ARTIKEL                                                 */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="artikel" className="relative z-10 py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Artikel"
            title="Renungan & Pengetahuan"
            subtitle="Diperkaya dengan tulisan rohani, parenting, psikologi, pendidikan, dan keluarga untuk kehidupan Anda."
          />

          {/* Filter Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {(['Semua', ...ARTIKEL_KATEGORI] as const).map(kat => (
              <button
                key={kat}
                onClick={() => setArtikelFilter(kat)}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${artikelFilter === kat
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                    : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 border border-slate-700'
                  }`}
              >
                {kat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtikel.map(artikel => (
              <article
                key={artikel.id}
                className={`glass p-6 bg-gradient-to-br ${artikel.warna} border ${artikel.border} hover:scale-[1.02] transition-transform duration-200 flex flex-col`}
              >
                <div className="text-4xl mb-4">{artikel.emoji}</div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 text-xs font-medium">{artikel.kategori}</span>
                  <span className="text-slate-600 text-xs">{artikel.tanggal}</span>
                </div>
                <h3 className="text-base font-bold text-white mb-2 leading-snug flex-1">{artikel.judul}</h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">{artikel.ringkasan}</p>
                <p className="text-indigo-400 text-xs font-medium">— {artikel.penulis}</p>
              </article>
            ))}
          </div>

          {filteredArtikel.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              Belum ada artikel dalam kategori ini.
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 7 — GALERI                                                  */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="galeri" className="relative z-10 py-24 px-6 bg-slate-900/40">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Galeri"
            title="Momen Bersama"
            subtitle="Setiap gambar adalah kenangan indah dari perjalanan iman kita bersama. Klik foto untuk memperbesar."
          />

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {activeGaleri.map(item => (
              <button
                key={item.id}
                onClick={() => setSelectedGaleri(item)}
                className={`aspect-square rounded-2xl bg-gradient-to-br ${item.bg} border border-slate-700 flex flex-col items-center justify-center gap-3 hover:scale-[1.03] hover:border-indigo-500/50 transition-all duration-200 cursor-pointer group`}
              >
                <span className="text-5xl group-hover:scale-110 transition-transform duration-200">{item.emoji}</span>
                <span className="text-slate-400 text-xs font-medium px-3 text-center leading-tight group-hover:text-white transition-colors">{item.caption}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 8 — SOSIAL MEDIA                                            */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="kontak" className="relative z-10 py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <SectionHeader
            label="Ikuti Kami"
            title="Terhubung di Media Sosial"
            subtitle="Ikuti kami di berbagai platform untuk mendapatkan konten rohani, berita gereja, dan inspirasi harian."
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {sosmedList.map(sm => (
              <a
                key={sm.nama}
                href={sm.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`glass p-6 border ${sm.bg} transition-all duration-200 hover:scale-[1.04] hover:shadow-xl ${sm.shadow} flex flex-col items-center gap-3 text-center`}
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${sm.warna} flex items-center justify-center text-white shadow-lg ${sm.shadow}`}>
                  {sm.icon}
                </div>
                <div>
                  <p className="font-bold text-white text-base">{sm.nama}</p>
                  <p className="text-slate-500 text-xs mt-0.5">{sm.handle}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* SECTION 9 — LOKASI & KONTAK                                         */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <section id="lokasi" ref={lokasiRef} className="relative z-10 py-24 px-6 bg-slate-900/40">
        <div className="max-w-7xl mx-auto">
          <SectionHeader
            label="Lokasi & Kontak"
            title="Temukan Kami"
            subtitle="Kami berlokasi di pusat kota Batu dan selalu siap menyambut kedatangan Anda."
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Google Maps embed */}
            <div className="glass overflow-hidden rounded-2xl">
              <iframe
                title="Lokasi Gereja DSCM Batu"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3951.4456!2d122.5234!3d-7.8765!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zN8KwNTInMzUuNCJTIDEyMsKwMzEnMjQuMiJF!5e0!3m2!1sid!2sid!4v1000000000000!5m2!1sid!2sid"
                width="100%"
                height="350"
                style={{ border: 0, display: 'block' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Kontak & Info */}
            <div className="space-y-4">
              {/* Alamat */}
              <div className="glass p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xl">
                    📍
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg mb-1">Alamat Gereja</h3>
                    <p className="text-slate-300 leading-relaxed">
                      Jl. Raya Batu No. 88<br />
                      Kota Batu, Jawa Timur 65311<br />
                      Indonesia
                    </p>
                  </div>
                </div>
              </div>

              {/* WhatsApp */}
              <a
                href="https://wa.me/6281234567890?text=Halo%2C%20saya%20ingin%20mengetahui%20informasi%20lebih%20lanjut%20tentang%20Gereja%20DSCM%20Batu."
                target="_blank"
                rel="noopener noreferrer"
                className="glass p-6 flex items-start gap-4 border border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60 hover:bg-emerald-500/10 transition-all duration-200 group"
              >
                <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xl">
                  💬
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg mb-1 group-hover:text-emerald-300 transition-colors">WhatsApp Pelayanan</h3>
                  <p className="text-slate-400 text-sm">Hubungi kami via WhatsApp untuk informasi ibadah, pelayanan, dan konsultasi pastoral.</p>
                  <p className="text-emerald-400 font-semibold mt-2">+62 812-3456-7890</p>
                </div>
              </a>

              {/* Telepon */}
              <a
                href="tel:+62341123456"
                className="glass p-6 flex items-start gap-4 border border-blue-500/30 bg-blue-500/5 hover:border-blue-500/60 hover:bg-blue-500/10 transition-all duration-200 group"
              >
                <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-xl">
                  📞
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg mb-1 group-hover:text-blue-300 transition-colors">Nomor Telepon Sekretariat</h3>
                  <p className="text-slate-400 text-sm">Senin – Sabtu, Pukul 08:00 – 17:00 WIB</p>
                  <p className="text-blue-400 font-semibold mt-2">(0341) 123-456</p>
                </div>
              </a>

              {/* Email */}
              <div className="glass p-6 flex items-start gap-4">
                <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-violet-500/20 border border-violet-500/30 flex items-center justify-center text-xl">
                  ✉️
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg mb-1">Email</h3>
                  <p className="text-slate-400 text-sm">Kirimkan pertanyaan atau saran kepada kami melalui email.</p>
                  <p className="text-violet-400 font-semibold mt-2">info@dscmbatu.org</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════ */}
      {/* FOOTER                                                              */}
      {/* ════════════════════════════════════════════════════════════════════ */}
      <footer className="relative z-10 border-t border-slate-800 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
                <svg viewBox="0 0 40 40" className="w-5 h-5" fill="none">
                  <rect x="17" y="4" width="6" height="32" rx="3" fill="white" fillOpacity="0.9" />
                  <rect x="6" y="13" width="28" height="6" rx="3" fill="white" fillOpacity="0.9" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-white text-sm">Gereja DSCM Batu</p>
                <p className="text-slate-500 text-xs">Berdiri sejak 1985</p>
              </div>
            </div>
            <p className="text-slate-500 text-sm text-center">
              © {new Date().getFullYear()} Gereja DSCM Batu. Semua hak dilindungi.
            </p>
            <div className="flex items-center gap-3">
              {sosmedList.map(sm => (
                <a
                  key={sm.nama}
                  href={sm.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${sm.warna} flex items-center justify-center text-white hover:scale-110 transition-transform`}
                  aria-label={sm.nama}
                >
                  <span className="scale-50">{sm.icon}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </PublicLayout>
  )
}
