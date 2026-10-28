/**
 * Buka PDF yang diambil lewat request ber-auth (Bearer/session) di tab baru.
 *
 * Lampiran laporan keuangan disimpan privat — tidak punya URL publik, jadi
 * harus diunduh sebagai blob dulu. Tab dibuka SEBELUM request (masih dalam
 * event klik) agar tidak diblokir popup blocker, lalu diarahkan ke blob URL.
 */
export async function bukaPdf(ambil: () => Promise<Blob>): Promise<void> {
  const tab = window.open('', '_blank')
  if (tab) tab.document.title = 'Memuat PDF…'
  try {
    const blob = await ambil()
    const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
    if (tab) tab.location.href = url
    else window.location.href = url
    // Blob URL dilepas setelah tab sempat memuatnya
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (err) {
    tab?.close()
    throw err
  }
}

/**
 * Unduh PDF ber-auth sebagai file dengan nama aslinya (revisi klien 2026-10-28:
 * lampiran bukan hanya bisa dilihat, tapi juga bisa diunduh).
 */
export async function unduhPdf(ambil: () => Promise<Blob>, nama: string): Promise<void> {
  const blob = await ambil()
  const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }))
  const a = document.createElement('a')
  a.href = url
  a.download = /\.pdf$/i.test(nama) ? nama : `${nama}.pdf`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
