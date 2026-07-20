<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\Keuangan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JemaatController extends Controller
{
    /**
     * Dashboard data untuk jemaat (anggota) setelah login.
     */
    public function dashboard(): JsonResponse
    {
        $user = auth()->user();

        // Jadwal ibadah berdasarkan jenis
        $jadwalRaya   = JadwalIbadah::where('jenis_ibadah', 'raya')->get();
        $jadwalHarian = JadwalIbadah::where('jenis_ibadah', 'harian')->get();

        // Ringkasan keuangan (hanya angka total, bukan detail per transaksi)
        $totalPemasukan   = Keuangan::where('jenis', 'pemasukan')->sum('nominal');
        $totalPengeluaran = Keuangan::where('jenis', 'pengeluaran')->sum('nominal');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        // Riwayat kehadiran jemaat yang sedang login (5 terbaru)
        $riwayatAbsensi = Absensi::with('jadwalIbadah')
            ->where('user_id', $user->id)
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'user' => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                'role'  => $user->role,
            ],
            'jadwal'  => [
                'raya'   => $jadwalRaya,
                'harian' => $jadwalHarian,
            ],
            'keuangan' => [
                'total_pemasukan'   => $totalPemasukan,
                'total_pengeluaran' => $totalPengeluaran,
                'saldo'             => $saldo,
            ],
            'riwayat_absensi' => $riwayatAbsensi,
        ]);
    }
}
