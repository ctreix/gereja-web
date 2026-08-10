<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use App\Models\Bidang;
use App\Models\GaleriAlbum;
use App\Models\JadwalIbadah;
use App\Models\Komisi;
use App\Models\LaporanKeuangan;
use App\Models\Pengurus;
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
        $totalJadwal  = JadwalIbadah::count();
        $totalBerita  = Berita::count();
        $totalKomisi  = Komisi::count();
        $totalAlbum   = GaleriAlbum::count();
        $totalPengurus = Pengurus::count();
        $totalBidang  = Bidang::count();

        // Ringkasan keuangan dari laporan keuangan
        $totalPemasukan   = LaporanKeuangan::sum('total_pemasukan');
        $totalPengeluaran = LaporanKeuangan::sum('total_pengeluaran');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        // Grafik bulanan — 12 bulan terakhir, grouped by bulan
        $chartData = LaporanKeuangan::select(
            'bulan',
            DB::raw('SUM(total_pemasukan) as total_pemasukan'),
            DB::raw('SUM(total_pengeluaran) as total_pengeluaran'),
        )
            ->whereNotNull('bulan')
            ->whereNotNull('tahun')
            ->where('tahun', '>=', date('Y') - 1)
            ->groupBy('bulan', 'tahun')
            ->orderBy('tahun')
            ->orderBy('bulan')
            ->get();

        // Recent data untuk quick overview
        $recentBerita  = Berita::orderBy('created_at', 'desc')->take(5)->get(['id', 'judul', 'kategori', 'tanggal', 'status']);
        $recentJadwal  = JadwalIbadah::orderBy('created_at', 'desc')->take(5)->get(['id', 'nama_ibadah', 'hari', 'jam_mulai', 'status']);

        return response()->json([
            'total_users'        => User::count(),
            'total_member'       => User::where('role', 'member')->count(),
            'total_jadwal'       => $totalJadwal,
            'total_berita'       => $totalBerita,
            'total_komisi'       => $totalKomisi,
            'total_album'        => $totalAlbum,
            'total_pengurus'     => $totalPengurus,
            'total_bidang'       => $totalBidang,
            'ringkasan_keuangan' => [
                'total_pemasukan'   => (float) $totalPemasukan,
                'total_pengeluaran' => (float) $totalPengeluaran,
                'saldo'             => (float) $saldo,
            ],
            'chart_bulanan'       => $chartData,
            'recent_berita'       => $recentBerita,
            'recent_jadwal'       => $recentJadwal,
        ]);
    }
}
