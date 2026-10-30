import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileSpreadsheet } from 'lucide-react'
import api from '@/lib/api'
import type { RekapPengunjung as Rekap } from '@/types'

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]
const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']

/** Tanggal hari ini menurut WIB (YYYY-MM-DD) — sama dengan zona pencatatan backend. */
function hariIniWib(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
}

/** Geser tanggal YYYY-MM-DD sebanyak n hari (aritmetika UTC agar bebas zona waktu). */
function geser(tgl: string, n: number): string {
  const d = new Date(`${tgl}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

function presetRentang(kode: string): [string, string] {
  const hariIni = hariIniWib()
  const [th, bl] = hariIni.split('-').map(Number)
  switch (kode) {
    case '30': return [geser(hariIni, -29), hariIni]
    case 'bulan-ini': return [`${hariIni.slice(0, 8)}01`, hariIni]
    case 'bulan-lalu': {
      const awal = new Date(Date.UTC(th, bl - 2, 1)).toISOString().slice(0, 10)
      const akhir = new Date(Date.UTC(th, bl - 1, 0)).toISOString().slice(0, 10)
      return [awal, akhir]
    }
    default: return [geser(hariIni, -6), hariIni] // 7 hari
  }
}

const PRESET: ReadonlyArray<[string, string]> = [
  ['7', '7 hari terakhir'],
  ['30', '30 hari terakhir'],
  ['bulan-ini', 'Bulan ini'],
  ['bulan-lalu', 'Bulan lalu'],
]

/** "2026-10-23" → "23/10/2026" */
const tglId = (t: string) => t.split('-').reverse().join('/')
const namaHari = (t: string) => NAMA_HARI[new Date(`${t}T00:00:00Z`).getUTCDay()]

async function unduhExcel(r: Rekap) {
  // Dimuat saat dibutuhkan saja — tidak membebani bundle dashboard
  const { default: writeExcelFile } = await import('write-excel-file/browser')
  const tebal = (value: string) => ({ value, fontWeight: 'bold' as const })
  const periode = `${tglId(r.dari)} s/d ${tglId(r.sampai)}`

  await writeExcelFile([
    {
      sheet: 'Ringkasan',
      columns: [{ width: 28 }, { width: 26 }],
      data: [
        [tebal('Rekap Pengunjung Website DSCM Batu'), null],
        ['Periode', periode],
        ['Jumlah hari', r.ringkasan.jumlah_hari],
        ['Total pengunjung', r.ringkasan.pengunjung],
        ['Total halaman dilihat', r.ringkasan.tayangan],
        ['Rata-rata pengunjung per hari', r.ringkasan.rata_rata_harian],
        [null, null],
        ['Catatan', 'Satu orang dihitung sekali per hari; bot & mesin pencari tidak dihitung.'],
        ['Diunduh', new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB'],
      ],
    },
    {
      sheet: 'Per Hari',
      columns: [{ width: 14 }, { width: 10 }, { width: 13 }, { width: 17 }],
      stickyRowsCount: 1,
      data: [
        [tebal('Tanggal'), tebal('Hari'), tebal('Pengunjung'), tebal('Halaman dilihat')],
        ...r.per_hari.map(h => [tglId(h.tanggal), namaHari(h.tanggal), h.pengunjung, h.tayangan]),
        [tebal('Total'), null, r.ringkasan.pengunjung, r.ringkasan.tayangan],
      ],
    },
    {
      sheet: 'Per Halaman',
      columns: [{ width: 44 }, { width: 22 }, { width: 13 }, { width: 17 }],
      stickyRowsCount: 1,
      data: [
        [tebal('Halaman'), tebal('Alamat'), tebal('Pengunjung'), tebal('Halaman dilihat')],
        ...r.per_halaman.map(h => [h.label, h.path, h.pengunjung, h.tayangan]),
      ],
    },
  ]).toFile(`Rekap Pengunjung ${r.dari} sd ${r.sampai}.xlsx`)
}

/**
 * Rekap pengunjung per rentang tanggal + unduh Excel (revisi klien 2026-10-30).
 */
export default function RekapPengunjung() {
  const [[dari, sampai], setRentang] = useState<[string, string]>(() => presetRentang('7'))
  const [preset, setPreset] = useState('7')
  const [rekap, setRekap] = useState<Rekap | null>(null)
  const [memuat, setMemuat] = useState(false)
  const [galat, setGalat] = useState('')
  const [mengunduh, setMengunduh] = useState(false)

  useEffect(() => {
    if (!dari || !sampai) return
    if (sampai < dari) { setGalat('Tanggal akhir tidak boleh sebelum tanggal awal.'); setRekap(null); return }
    let batal = false
    setMemuat(true)
    setGalat('')
    api.get<Rekap>('/admin/statistik-pengunjung/rekap', { params: { dari, sampai } })
      .then(res => { if (!batal) setRekap(res.data) })
      .catch(err => { if (!batal) { setRekap(null); setGalat(err.response?.data?.message || 'Gagal memuat rekap.') } })
      .finally(() => { if (!batal) setMemuat(false) })
    return () => { batal = true }
  }, [dari, sampai])

  const pilihPreset = (kode: string) => { setPreset(kode); setRentang(presetRentang(kode)) }
  const ubahTanggal = (i: 0 | 1, nilai: string) => {
    setPreset('')
    setRentang(r => (i === 0 ? [nilai, r[1]] : [r[0], nilai]))
  }

  const unduh = async () => {
    if (!rekap) return
    setMengunduh(true)
    try { await unduhExcel(rekap) } catch { setGalat('Gagal membuat file Excel.') } finally { setMengunduh(false) }
  }

  const hariIni = hariIniWib()
  const maxHarian = Math.max(1, ...(rekap?.per_hari.map(h => h.pengunjung) ?? []))

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease, delay: 0.3 }}
      className="bg-white border border-ivory-200 rounded-2xl p-6 mt-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <FileSpreadsheet size={18} className="text-gold-600" />
            <h3 className="font-display font-bold text-ink-950 text-base">Rekap Pengunjung</h3>
          </div>
          <p className="font-sans text-ink-400 text-xs">Pilih rentang tanggal, lalu unduh sebagai file Excel.</p>
        </div>
        <button
          type="button"
          onClick={unduh}
          disabled={!rekap || memuat || mengunduh}
          className="btn-admin btn-admin-primary shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download size={15} />
          {mengunduh ? 'Menyiapkan…' : 'Unduh Excel'}
        </button>
      </div>

      {/* Pilihan rentang */}
      <div className="flex flex-wrap gap-2 mb-3">
        {PRESET.map(([kode, label]) => (
          <button
            key={kode}
            type="button"
            onClick={() => pilihPreset(kode)}
            aria-pressed={preset === kode}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              preset === kode
                ? 'bg-gold-600 text-white border-gold-600'
                : 'bg-white text-ink-600 border-ivory-300 hover:border-gold-400'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 font-sans text-sm text-ink-600 mb-5">
        <label className="flex items-center gap-2">
          Dari
          <input type="date" value={dari} max={hariIni} onChange={e => ubahTanggal(0, e.target.value)} className="input-admin !w-auto !py-1.5" />
        </label>
        <label className="flex items-center gap-2">
          sampai
          <input type="date" value={sampai} max={hariIni} onChange={e => ubahTanggal(1, e.target.value)} className="input-admin !w-auto !py-1.5" />
        </label>
      </div>

      {galat && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 font-sans text-sm mb-4">{galat}</div>
      )}

      {memuat && !rekap && (
        <div className="flex items-center gap-3 text-ink-400 font-sans text-sm">
          <div className="w-5 h-5 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
          Memuat rekap...
        </div>
      )}

      {rekap && (
        <div className={`transition-opacity ${memuat ? 'opacity-50' : ''}`}>
          {/* Ringkasan */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            {([
              ['Pengunjung', rekap.ringkasan.pengunjung],
              ['Halaman dilihat', rekap.ringkasan.tayangan],
              ['Rata-rata / hari', rekap.ringkasan.rata_rata_harian],
              ['Jumlah hari', rekap.ringkasan.jumlah_hari],
            ] as const).map(([label, nilai]) => (
              <div key={label} className="rounded-xl bg-ivory-50 border border-ivory-200 px-4 py-3">
                <p className="font-sans text-ink-400 text-[11px] font-medium uppercase tracking-[0.06em]">{label}</p>
                <p className="font-sans font-bold text-ink-950 text-xl tabular-nums mt-0.5">{nilai.toLocaleString('id-ID')}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Per hari */}
            <div className="min-w-0">
              <p className="font-sans text-xs font-semibold text-ink-700 mb-2">Per hari</p>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-ivory-200">
                <table className="w-full font-sans text-sm">
                  <thead className="bg-ivory-50 text-ink-500 text-xs sticky top-0">
                    <tr>
                      <th className="text-left font-medium px-2 sm:px-3 py-2">Tanggal</th>
                      <th className="text-right font-medium px-2 sm:px-3 py-2">Pengunjung</th>
                      <th className="text-right font-medium px-2 sm:px-3 py-2">Dilihat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...rekap.per_hari].reverse().map(h => (
                      <tr key={h.tanggal} className="border-t border-ivory-100">
                        <td className="px-2 sm:px-3 py-1.5 text-ink-700 whitespace-nowrap">
                          <span className="text-ink-400 text-xs w-12 inline-block">{namaHari(h.tanggal).slice(0, 3)}</span>
                          {tglId(h.tanggal)}
                        </td>
                        <td className="px-2 sm:px-3 py-1.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="hidden sm:block w-16 h-1.5 rounded-full bg-ivory-100 overflow-hidden">
                              <div className="h-full bg-gold-500 rounded-full" style={{ width: `${(h.pengunjung / maxHarian) * 100}%` }} />
                            </div>
                            <span className="tabular-nums text-ink-900 w-8">{h.pengunjung}</span>
                          </div>
                        </td>
                        <td className="px-2 sm:px-3 py-1.5 text-right tabular-nums text-ink-500">{h.tayangan}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Per halaman */}
            <div className="min-w-0">
              <p className="font-sans text-xs font-semibold text-ink-700 mb-2">Per halaman</p>
              <div className="max-h-72 overflow-y-auto rounded-xl border border-ivory-200">
                {rekap.per_halaman.length === 0 ? (
                  <p className="font-sans text-sm text-ink-400 p-4">Belum ada kunjungan pada rentang ini.</p>
                ) : (
                  <table className="w-full font-sans text-sm">
                    <thead className="bg-ivory-50 text-ink-500 text-xs sticky top-0">
                      <tr>
                        <th className="text-left font-medium px-2 sm:px-3 py-2">Halaman</th>
                        <th className="text-right font-medium px-2 sm:px-3 py-2">Pengunjung</th>
                        <th className="text-right font-medium px-2 sm:px-3 py-2">Dilihat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rekap.per_halaman.map(h => (
                        <tr key={h.path} className="border-t border-ivory-100">
                          <td className="px-2 sm:px-3 py-1.5 text-ink-700 max-w-0 w-full truncate" title={h.path}>{h.label}</td>
                          <td className="px-2 sm:px-3 py-1.5 text-right tabular-nums text-ink-900">{h.pengunjung}</td>
                          <td className="px-2 sm:px-3 py-1.5 text-right tabular-nums text-ink-500">{h.tayangan}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  )
}
