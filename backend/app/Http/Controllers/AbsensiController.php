<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AbsensiController extends Controller
{
    /**
     * Display a listing of all absensi (admin only).
     */
    public function index(): JsonResponse
    {
        $absensi = Absensi::with(['user', 'jadwalIbadah'])->latest()->get();

        return response()->json($absensi);
    }

    /**
     * Get form data for creating absensi (jemaat list + jadwal list).
     */
    public function create(): JsonResponse
    {
        $jemaat = User::where('role', '!=', 'admin')->get(['id', 'name', 'email']);
        $jadwal = JadwalIbadah::all();

        return response()->json([
            'jemaat' => $jemaat,
            'jadwal' => $jadwal,
        ]);
    }

    /**
     * Store a newly created absensi.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'user_id'          => 'required|exists:users,id',
            'jadwal_ibadah_id' => 'required|exists:jadwal_ibadah,id',
        ]);

        // Cegah double absen di ibadah yang sama pada hari yang sama
        $sudahAbsen = Absensi::where('user_id', $request->user_id)
            ->where('jadwal_ibadah_id', $request->jadwal_ibadah_id)
            ->whereDate('waktu_hadir', now()->toDateString())
            ->exists();

        if ($sudahAbsen) {
            return response()->json([
                'message' => 'Jemaat ini sudah tercatat hadir pada ibadah tersebut hari ini!',
            ], 422);
        }

        $absensi = Absensi::create([
            'user_id'          => $request->user_id,
            'jadwal_ibadah_id' => $request->jadwal_ibadah_id,
            'waktu_hadir'      => now(),
        ]);

        return response()->json([
            'message' => 'Kehadiran jemaat berhasil dicatat!',
            'data'    => $absensi->load(['user', 'jadwalIbadah']),
        ], 201);
    }

    /**
     * Remove the specified absensi.
     */
    public function destroy(Absensi $absensi): JsonResponse
    {
        $absensi->delete();

        return response()->json(['message' => 'Data absensi berhasil dihapus!']);
    }
}