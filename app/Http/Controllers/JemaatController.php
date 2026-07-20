<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\Keuangan;
use Illuminate\Http\Request;
use Illuminate\View\View;

class JemaatController extends Controller
{
    /**
     * Dashboard khusus jemaat (anggota) setelah login.
     */
    public function dashboard(): View
    {
        $user = auth()->user();

        // Jadwal ibadah mendatang
        $jadwalRaya   = JadwalIbadah::where('jenis_ibadah', 'raya')->get();
        $jadwalHarian = JadwalIbadah::where('jenis_ibadah', 'harian')->get();

        // Ringkasan keuangan (hanya angka total, bukan detail)
        $totalPemasukan   = Keuangan::where('jenis', 'pemasukan')->sum('nominal');
        $totalPengeluaran = Keuangan::where('jenis', 'pengeluaran')->sum('nominal');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        // Riwayat kehadiran jemaat yang sedang login
        $riwayatAbsensi = Absensi::with('jadwalIbadah')
            ->where('user_id', $user->id)
            ->latest()
            ->take(5)
            ->get();

        return view('jemaat.dashboard', compact(
            'user',
            'jadwalRaya',
            'jadwalHarian',
            'totalPemasukan',
            'totalPengeluaran',
            'saldo',
            'riwayatAbsensi'
        ));
    }
}
