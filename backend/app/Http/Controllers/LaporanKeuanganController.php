<?php

namespace App\Http\Controllers;

use App\Models\LaporanKeuangan;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class LaporanKeuanganController extends Controller
{
    // ─── Kategori (dokumentasi) ─────────────────────────────────────────────
    // Sumber kebenaran daftar kategori ada di frontend (lib/kategoriKeuangan.ts);
    // backend sengaja hanya memvalidasi string ≤100 agar laporan lama (kategori
    // sebelum revisi 2026-10-22) tetap valid. Format sekarang = laporan bendahara:
    const KATEGORI_PEMASUKAN  = ['persembahan', 'perpuluhan', 'kontribusi_divisi', 'pemasukan_lain'];
    const KATEGORI_PENGELUARAN = [
        'beban_honor', 'beban_utility', 'beban_iuran', 'beban_transportasi', 'beban_kantor',
        'beban_maintenance', 'beban_penatalayanan', 'beban_partisipasi', 'beban_pajak',
        'beban_subsidi_divisi', 'beban_lain',
    ];

    /** Disk PRIVAT untuk lampiran PDF — file tidak bisa diakses lewat URL publik. */
    const DISK_LAMPIRAN = 'local';

    /** Pesan untuk kombinasi bulan+tahun yang sudah terpakai (lapisan API & DB). */
    const PESAN_PERIODE_DUPLIKAT = 'Sudah ada laporan keuangan untuk bulan dan tahun tersebut. Pilih bulan atau tahun lain.';

    /**
     * Public: daftar laporan (ringkasan).
     * Bisa difilter per bulan & tahun.
     */
    public function index(Request $request): JsonResponse
    {
        $query = LaporanKeuangan::with('rincian')->orderBy('tahun', 'desc')
            ->orderBy('bulan', 'desc')
            ->orderBy('created_at', 'desc');

        // Filter by bulan & tahun
        if ($request->filled('tahun')) {
            $query->where('tahun', $request->tahun);
        }
        if ($request->filled('bulan')) {
            $query->where('bulan', $request->bulan);
        }

        // Public: hanya tampilkan yang published
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    /**
     * Detail laporan dengan rincian.
     */
    public function show(LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        if ($laporanKeuangan->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Laporan tidak ditemukan.');
            }
        }

        $laporanKeuangan->load('rincian');
        return response()->json($laporanKeuangan);
    }

    /**
     * Store laporan baru (beserta rincian).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'             => 'required|string|max:255',
            'periode'           => 'required|string|max:100',
            'bulan'             => [
                'nullable', 'integer', 'min:1', 'max:12',
                // Kombinasi Bulan + Tahun harus unik (satu laporan per periode)
                Rule::unique('laporan_keuangans', 'bulan')->where('tahun', $request->input('tahun')),
            ],
            'tahun'             => 'nullable|integer|min:2000|max:2099',
            'saldo_awal'        => 'nullable|numeric|min:0',
            'deskripsi'         => 'nullable|string',
            'status'            => 'required|in:draft,publish',
            'rincian'           => 'nullable|array',
            'rincian.*.jenis'   => 'required|in:pemasukan,pengeluaran',
            'rincian.*.kategori' => 'required|string|max:100',
            'rincian.*.deskripsi' => 'nullable|string|max:500',
            'rincian.*.jumlah'  => 'required|numeric|min:0',
        ], [
            'bulan.unique' => self::PESAN_PERIODE_DUPLIKAT,
        ]);

        // Hitung total dari rincian
        $totalPemasukan  = 0;
        $totalPengeluaran = 0;

        $rincianData = $request->input('rincian', []);
        foreach ($rincianData as $r) {
            if ($r['jenis'] === 'pemasukan') {
                $totalPemasukan += (float) $r['jumlah'];
            } else {
                $totalPengeluaran += (float) $r['jumlah'];
            }
        }

        $validated['total_pemasukan']  = $totalPemasukan;
        $validated['total_pengeluaran'] = $totalPengeluaran;
        $validated['saldo_awal']        = $request->input('saldo_awal', 0);
        $validated['saldo']             = $validated['saldo_awal'] + $totalPemasukan - $totalPengeluaran;
        $validated['user_id']           = auth()->id();

        // Satu transaksi: laporan tidak tersimpan tanpa rinciannya
        try {
            $laporan = DB::transaction(function () use ($validated, $rincianData) {
                $laporan = LaporanKeuangan::create($validated);

                foreach ($rincianData as $r) {
                    $laporan->rincian()->create([
                        'jenis'      => $r['jenis'],
                        'kategori'   => $r['kategori'],
                        'deskripsi'  => $r['deskripsi'] ?? null,
                        'jumlah'     => $r['jumlah'],
                    ]);
                }

                return $laporan;
            });
        } catch (QueryException $e) {
            // Safety net race condition — unique index (bulan, tahun) di level DB
            $this->rethrowUniqueViolation($e, 'bulan', self::PESAN_PERIODE_DUPLIKAT);
        }

        $laporan->load('rincian');

        return response()->json(['message' => 'Laporan keuangan berhasil ditambahkan.', 'data' => $laporan], 201);
    }

    /**
     * Update laporan (beserta rincian).
     */
    public function update(Request $request, LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $validated = $request->validate([
            'judul'             => 'required|string|max:255',
            'periode'           => 'required|string|max:100',
            'bulan'             => [
                'nullable', 'integer', 'min:1', 'max:12',
                // Kombinasi Bulan + Tahun harus unik — kecuali laporan ini sendiri
                Rule::unique('laporan_keuangans', 'bulan')
                    ->where('tahun', $request->input('tahun'))
                    ->ignore($laporanKeuangan->id),
            ],
            'tahun'             => 'nullable|integer|min:2000|max:2099',
            'saldo_awal'        => 'nullable|numeric|min:0',
            'deskripsi'         => 'nullable|string',
            'status'            => 'required|in:draft,publish',
            'rincian'           => 'nullable|array',
            // id rincian wajib milik laporan ini — cegah edit laporan A mengubah rincian laporan B
            'rincian.*.id'      => [
                'nullable', 'integer',
                Rule::exists('rincian_keuangans', 'id')->where('laporan_id', $laporanKeuangan->id),
            ],
            'rincian.*.jenis'   => 'required|in:pemasukan,pengeluaran',
            'rincian.*.kategori' => 'required|string|max:100',
            'rincian.*.deskripsi' => 'nullable|string|max:500',
            'rincian.*.jumlah'  => 'required|numeric|min:0',
        ], [
            'bulan.unique' => self::PESAN_PERIODE_DUPLIKAT,
            'rincian.*.id.exists' => 'Rincian tidak ditemukan pada laporan ini. Muat ulang halaman lalu coba lagi.',
        ]);

        // Hitung total dari rincian
        $totalPemasukan  = 0;
        $totalPengeluaran = 0;

        $rincianData = $request->input('rincian', []);

        foreach ($rincianData as $r) {
            if ($r['jenis'] === 'pemasukan') {
                $totalPemasukan += (float) $r['jumlah'];
            } else {
                $totalPengeluaran += (float) $r['jumlah'];
            }
        }

        $validated['total_pemasukan']  = $totalPemasukan;
        $validated['total_pengeluaran'] = $totalPengeluaran;
        $validated['saldo_awal']        = $request->input('saldo_awal', $laporanKeuangan->saldo_awal);
        $validated['saldo']             = $validated['saldo_awal'] + $totalPemasukan - $totalPengeluaran;

        // Satu transaksi: rincian & total laporan tersimpan bersamaan atau tidak sama sekali
        try {
            DB::transaction(function () use ($laporanKeuangan, $rincianData, $validated) {
                $incomingIds = [];

                foreach ($rincianData as $r) {
                    $data = [
                        'jenis'      => $r['jenis'],
                        'kategori'   => $r['kategori'],
                        'deskripsi'  => $r['deskripsi'] ?? null,
                        'jumlah'     => $r['jumlah'],
                    ];

                    if (!empty($r['id'])) {
                        $incomingIds[] = $r['id'];
                        // Update existing — dibatasi ke rincian milik laporan ini
                        $laporanKeuangan->rincian()->where('id', $r['id'])->update($data);
                    } else {
                        $newRincian = $laporanKeuangan->rincian()->create($data);
                        $incomingIds[] = $newRincian->id;
                    }
                }

                // Hapus rincian yang tidak ada di incomingIds
                $laporanKeuangan->rincian()->whereNotIn('id', $incomingIds)->delete();

                $laporanKeuangan->update($validated);
            });
        } catch (QueryException $e) {
            // Safety net race condition — unique index (bulan, tahun) di level DB
            $this->rethrowUniqueViolation($e, 'bulan', self::PESAN_PERIODE_DUPLIKAT);
        }
        $laporanKeuangan->load('rincian');

        return response()->json(['message' => 'Laporan keuangan berhasil diperbarui.', 'data' => $laporanKeuangan]);
    }

    public function destroy(LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $this->hapusFileLampiran($laporanKeuangan);
        $laporanKeuangan->delete();
        return response()->json(['message' => 'Laporan keuangan berhasil dihapus.']);
    }

    // ─── Lampiran PDF laporan resmi (revisi klien 2026-10-22) ───────────────

    /**
     * Admin: unggah / ganti lampiran PDF laporan resmi bendahara.
     */
    public function unggahLampiran(Request $request, LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $request->validate([
            'lampiran' => 'required|file|mimes:pdf|mimetypes:application/pdf|max:10240',
        ], [
            'lampiran.required'  => 'Pilih file PDF laporan terlebih dahulu.',
            'lampiran.mimes'     => 'Lampiran harus berupa file PDF.',
            'lampiran.mimetypes' => 'Lampiran harus berupa file PDF.',
            'lampiran.max'       => 'Ukuran PDF maksimal 10 MB.',
            'lampiran.uploaded'  => 'PDF gagal diunggah. Ukuran maksimal 10 MB.',
        ]);

        $file = $request->file('lampiran');
        $path = $file->store('laporan-keuangan', self::DISK_LAMPIRAN);
        if (!$path) {
            abort(500, 'Gagal menyimpan lampiran. Coba lagi.');
        }

        // File lama dihapus setelah file baru pasti tersimpan
        $this->hapusFileLampiran($laporanKeuangan);
        $laporanKeuangan->forceFill([
            'lampiran'      => $path,
            'lampiran_nama' => mb_substr($file->getClientOriginalName(), 0, 255),
        ])->save();

        return response()->json([
            'message' => 'Lampiran PDF berhasil diunggah.',
            'data'    => $laporanKeuangan->fresh('rincian'),
        ]);
    }

    /**
     * Admin: hapus lampiran PDF.
     */
    public function hapusLampiran(LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $this->hapusFileLampiran($laporanKeuangan);
        $laporanKeuangan->forceFill(['lampiran' => null, 'lampiran_nama' => null])->save();

        return response()->json([
            'message' => 'Lampiran PDF dihapus.',
            'data'    => $laporanKeuangan->fresh('rincian'),
        ]);
    }

    /**
     * Lihat / unduh lampiran PDF.
     * Finance token: hanya laporan publish. Admin: semua.
     */
    public function unduhLampiran(LaporanKeuangan $laporanKeuangan)
    {
        if ($laporanKeuangan->status !== 'publish' && (!auth()->check() || !auth()->user()->isAdmin())) {
            abort(404, 'Laporan tidak ditemukan.');
        }

        $path = $laporanKeuangan->lampiran;
        if (!$path || !Storage::disk(self::DISK_LAMPIRAN)->exists($path)) {
            abort(404, 'Lampiran tidak ditemukan.');
        }

        $nama = $laporanKeuangan->lampiran_nama ?: 'laporan-keuangan.pdf';

        return Storage::disk(self::DISK_LAMPIRAN)->response($path, $nama, [
            'Content-Type'           => 'application/pdf',
            'X-Content-Type-Options' => 'nosniff',
        ], 'inline');
    }

    private function hapusFileLampiran(LaporanKeuangan $laporanKeuangan): void
    {
        if ($laporanKeuangan->lampiran) {
            Storage::disk(self::DISK_LAMPIRAN)->delete($laporanKeuangan->lampiran);
        }
    }

    /**
     * Endpoint untuk grafik: data pemasukan & pengeluaran per bulan/tahun.
     */
    public function chartData(Request $request): JsonResponse
    {
        $tahun = $request->input('tahun', date('Y'));

        $query = LaporanKeuangan::where('tahun', $tahun)->orderBy('bulan');

        // Public: hanya data publish; Admin: semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        $laporan = $query->get(['bulan', 'total_pemasukan', 'total_pengeluaran']);

        // Inisialisasi 12 bulan
        $data = [];
        for ($b = 1; $b <= 12; $b++) {
            $data[] = [
                'bulan'           => $b,
                'total_pemasukan'  => 0,
                'total_pengeluaran' => 0,
            ];
        }

        foreach ($laporan as $l) {
            if ($l->bulan >= 1 && $l->bulan <= 12) {
                $data[$l->bulan - 1]['total_pemasukan']  = (float) $l->total_pemasukan;
                $data[$l->bulan - 1]['total_pengeluaran'] = (float) $l->total_pengeluaran;
            }
        }

        return response()->json([
            'tahun' => (int) $tahun,
            'data'  => $data,
        ]);
    }

    /**
     * Daftar tahun yang tersedia (untuk filter).
     */
    public function availableYears(): JsonResponse
    {
        $query = LaporanKeuangan::whereNotNull('tahun');

        // Public: hanya tahun dengan data publish; Admin: semua
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        $years = $query->distinct()->orderBy('tahun', 'desc')->pluck('tahun');

        return response()->json($years);
    }
}
