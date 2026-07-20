<?php

use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AbsensiController;
use Illuminate\Support\Facades\Route;
use App\Models\JadwalIbadah;

Route::get('/', function () {
    $jadwalSebab = JadwalIbadah::all(); 
    return view('welcome', ['jadwal' => $jadwalSebab]);
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'role:admin'])->group(function () {
    
    Route::get('/admin/dashboard', function () {
        $totalJemaat = \App\Models\User::where('role', '!=', 'admin')->count();
        $totalJadwal = \App\Models\JadwalIbadah::count();
        $totalAbsensi = \App\Models\Absensi::count();

        $statistikJadwal = \App\Models\JadwalIbadah::withCount('absensis')->get();

        $labels = $statistikJadwal->pluck('nama_ibadah');
        $data = $statistikJadwal->pluck('absensis_count');

        return view('dashboard', compact('totalJemaat', 'totalJadwal', 'totalAbsensi', 'labels', 'data'));
    })->name('dashboard');

    Route::resource('/admin/jadwal', JadwalIbadahController::class);

    Route::resource('/admin/absensi', AbsensiController::class);

    Route::resource('/admin/keuangan', KeuanganController::class);
});

require __DIR__.'/auth.php';