<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use App\Models\GaleriAlbum;
use App\Models\JadwalIbadah;
use App\Models\Komisi;
use App\Models\LaporanKeuangan;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminController extends Controller
{
    /**
     * Admin dashboard summary data with all content counts & financial summary.
     */
    public function dashboard(): JsonResponse
    {
        $totalJemaat  = User::where('role', 'member')->count();
        $totalJadwal  = JadwalIbadah::count();
        $totalBerita  = Berita::count();
        $totalKomisi  = Komisi::count();
        $totalAlbum   = GaleriAlbum::count();

        // Ringkasan keuangan dari laporan keuangan
        $totalPemasukan   = LaporanKeuangan::sum('total_pemasukan');
        $totalPengeluaran = LaporanKeuangan::sum('total_pengeluaran');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        return response()->json([
            'total_jemaat'       => $totalJemaat,
            'total_jadwal'       => $totalJadwal,
            'total_berita'       => $totalBerita,
            'total_komisi'       => $totalKomisi,
            'total_album'        => $totalAlbum,
            'ringkasan_keuangan' => [
                'total_pemasukan'   => (float) $totalPemasukan,
                'total_pengeluaran' => (float) $totalPengeluaran,
                'saldo'             => (float) $saldo,
            ],
        ]);
    }
}
