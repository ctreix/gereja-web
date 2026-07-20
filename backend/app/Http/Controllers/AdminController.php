<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminController extends Controller
{
    /**
     * Admin dashboard summary data.
     */
    public function dashboard(): JsonResponse
    {
        $totalJemaat  = User::where('role', '!=', 'admin')->count();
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

        return response()->json([
            'total_jemaat'    => $totalJemaat,
            'total_jadwal'    => $totalJadwal,
            'total_absensi'   => $totalAbsensi,
            'statistik_jadwal' => $statistikJadwal,
        ]);
    }
}
