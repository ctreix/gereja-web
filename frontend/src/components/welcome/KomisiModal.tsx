export default function KomisiModal({ komisi, onClose }: { komisi: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={onClose}>
      <div className="glass w-full max-w-2xl max-h-[90vh] overflow-y-auto relative" onClick={e => e.stopPropagation()}>
        <div className={`bg-gradient-to-r ${komisi.warna} p-8 rounded-t-2xl border-b border-slate-700`}>
          <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-slate-800/80 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition" aria-label="Tutup">✕</button>
          <div className="text-5xl mb-3">{komisi.icon}</div>
          <h3 className="text-2xl font-extrabold text-white">{komisi.nama}</h3>
          <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${komisi.badge}`}>Komisi & Bidang Pelayanan</span>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-2">Profil</h4>
            <p className="text-slate-300 leading-relaxed text-base">{komisi.profil}</p>
          </div>
          {komisi.jadwal && komisi.jadwal.length > 0 && (<><hr className="border-slate-700/50" />
            <div>
              <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Jadwal Pelayanan</h4>
              <div className="space-y-2">
                {komisi.jadwal.map((j: any, i: number) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
                    <div className="text-center min-w-16"><p className="text-xs text-slate-500">Hari</p><p className="text-sm font-semibold text-white">{j.hari}</p></div>
                    <div className="text-center min-w-14"><p className="text-xs text-slate-500">Jam</p><p className="text-sm font-semibold text-indigo-400">{j.jam}</p></div>
                    <div className="flex-1"><p className="text-sm font-medium text-white">{j.nama}</p></div>
                  </div>
                ))}
              </div>
            </div></>)}
          {komisi.galeri && komisi.galeri.length > 0 && (<><hr className="border-slate-700/50" />
            <div>
              <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Galeri</h4>
              <div className="grid grid-cols-4 gap-3">
                {komisi.galeri.map((em: string, i: number) => (
                  <div key={i} className={`aspect-square rounded-xl bg-gradient-to-br ${komisi.warna} border ${komisi.border} flex items-center justify-center text-3xl hover:scale-105 transition-transform`}>{em}</div>
                ))}
              </div>
            </div></>)}
          {komisi.kegiatan && komisi.kegiatan.length > 0 && (<><hr className="border-slate-700/50" />
            <div>
              <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-3">Program & Kegiatan</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {komisi.kegiatan.map((k: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-slate-300 text-sm"><span className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0" />{k}</li>
                ))}
              </ul>
            </div></>)}
          <button onClick={onClose} className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition mt-2">Tutup</button>
        </div>
      </div>
    </div>
  )
}
