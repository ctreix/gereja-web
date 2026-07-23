<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\Artikel;
use App\Models\Berita;
use App\Models\GaleriAlbum;
use App\Models\JadwalIbadah;
use App\Models\Komisi;
use App\Models\LaporanKeuangan;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Admin dashboard summary data with all content counts & financial summary.
     */
    public function dashboard(): JsonResponse
    {
        $totalJemaat  = User::where('role', 'anggota')->count();
        $totalJadwal  = JadwalIbadah::count();
        $totalAbsensi = Absensi::count();
        $totalBerita  = Berita::count();
        $totalArtikel = Artikel::count();
        $totalKomisi  = Komisi::count();
        $totalAlbum   = GaleriAlbum::count();

        // Ringkasan keuangan dari laporan keuangan
        $totalPemasukan   = LaporanKeuangan::sum('total_pemasukan');
        $totalPengeluaran = LaporanKeuangan::sum('total_pengeluaran');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        $statistikJadwal = JadwalIbadah::withCount('absensis')->get()->map(function ($jadwal) {
            return [
                'id'           => $jadwal->id,
                'nama_ibadah'  => $jadwal->nama_ibadah,
                'jenis_ibadah' => $jadwal->jenis_ibadah,
                'jumlah_hadir' => $jadwal->absensis_count,
            ];
        });

        // Fetch attendance trends for the last 10 dates with attendance
        $trenKehadiran = Absensi::select(
            DB::raw('DATE(waktu_hadir) as tanggal'),
            DB::raw('count(*) as jumlah')
        )
        ->groupBy('tanggal')
        ->orderBy('tanggal', 'asc')
        ->take(10)
        ->get();

        return response()->json([
            'total_jemaat'       => $totalJemaat,
            'total_jadwal'       => $totalJadwal,
            'total_absensi'      => $totalAbsensi,
            'total_berita'       => $totalBerita,
            'total_artikel'      => $totalArtikel,
            'total_komisi'       => $totalKomisi,
            'total_album'        => $totalAlbum,
            'ringkasan_keuangan' => [
                'total_pemasukan'   => (float) $totalPemasukan,
                'total_pengeluaran' => (float) $totalPengeluaran,
                'saldo'             => (float) $saldo,
            ],
            'statistik_jadwal'   => $statistikJadwal,
            'tren_kehadiran'     => $trenKehadiran,
        ]);
    }
}
