<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Admin dashboard summary data including attendance trends.
     */
    public function dashboard(): JsonResponse
    {
        $totalJemaat  = User::where('role', 'anggota')->count();
        $totalJadwal  = JadwalIbadah::count();
        $totalAbsensi = Absensi::count();

        $statistikJadwal = JadwalIbadah::withCount('absensis')->get()->map(function ($jadwal) {
            return [
                'id'           => $jadwal->id,
                'nama_ibadah'  => $jadwal->nama_ibadah,
                'jenis_ibadah' => $jadwal->jenis_ibadah,
                'jumlah_hadir' => $jadwal->absensis_count,
            ];
        });

        // Fetch attendance trends for the last 7 days of attendance
        $trenKehadiran = Absensi::select(
            DB::raw('DATE(waktu_hadir) as tanggal'),
            DB::raw('count(*) as jumlah')
        )
        ->groupBy('tanggal')
        ->orderBy('tanggal', 'asc')
        ->take(10)
        ->get();

        return response()->json([
            'total_jemaat'     => $totalJemaat,
            'total_jadwal'     => $totalJadwal,
            'total_absensi'    => $totalAbsensi,
            'statistik_jadwal' => $statistikJadwal,
            'tren_kehadiran'   => $trenKehadiran,
        ]);
    }
}
