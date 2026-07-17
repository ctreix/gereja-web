<?php

namespace App\Http\Controllers;

use App\Models\Absensi;
use App\Models\JadwalIbadah;
use App\Models\User;
use Illuminate\Http\Request;

class AbsensiController extends Controller
{
    public function index()
    {
        $absensi = Absensi::with(['user', 'jadwalIbadah'])->latest()->get();
        return view('admin.absensi.index', compact('absensi'));
    }

    public function create()
    {
        $jemaat = User::where('role', '!=', 'admin')->get(); // Hanya jemaat biasa
        $jadwal = JadwalIbadah::all();
        
        return view('admin.absensi.create', compact('jemaat', 'jadwal'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|exists:users,id',
            'jadwal_ibadah_id' => 'required|exists:jadwal_ibadah,id',
        ]);

        // Cek apakah jemaat tersebut sudah absen di ibadah yang sama hari ini (mencegah double absen)
        $sudahAbsen = Absensi::where('user_id', $request->user_id)
            ->where('jadwal_ibadah_id', $request->jadwal_ibadah_id)
            ->whereDate('waktu_hadir', now()->toDateString())
            ->exists();

        if ($sudahAbsen) {
            return redirect()->back()->withErrors(['error' => 'Jemaat ini sudah tercatat hadir pada ibadah tersebut hari ini!']);
        }

        Absensi::create([
            'user_id' => $request->user_id,
            'jadwal_ibadah_id' => $request->jadwal_ibadah_id,
            'waktu_hadir' => now(),
        ]);

        return redirect()->route('absensi.index')->with('success', 'Kehadiran jemaat berhasil dicatat!');
    }
}