<?php

use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\JemaatController;
use App\Http\Controllers\KeuanganController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\AbsensiController;
use Illuminate\Support\Facades\Route;
use App\Models\JadwalIbadah;

// ─────────────────────────────────────────────────────────────────────────────
// Halaman Publik — Dapat diakses tanpa login
// ─────────────────────────────────────────────────────────────────────────────
Route::get('/', function () {
    $jadwalRaya   = JadwalIbadah::where('jenis_ibadah', 'raya')->get();
    $jadwalHarian = JadwalIbadah::where('jenis_ibadah', 'harian')->get();
    return view('welcome', compact('jadwalRaya', 'jadwalHarian'));
});

// ─────────────────────────────────────────────────────────────────────────────
// Profile — Semua user yang sudah login
// ─────────────────────────────────────────────────────────────────────────────
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ─────────────────────────────────────────────────────────────────────────────
// Admin / Superadmin — Hanya role 'admin'
// ─────────────────────────────────────────────────────────────────────────────
Route::middleware(['auth', 'role:admin'])->group(function () {

    // Dashboard Admin
    Route::get('/admin/dashboard', function () {
        $totalJemaat  = \App\Models\User::where('role', '!=', 'admin')->count();
        $totalJadwal  = \App\Models\JadwalIbadah::count();
        $totalAbsensi = \App\Models\Absensi::count();

        // Grafik perkembangan kehadiran per minggu (4 minggu terakhir)
        $weekLabels = [];
        $weekData   = [];

        for ($i = 3; $i >= 0; $i--) {
            $start = now()->startOfWeek()->subWeeks($i);
            $end   = now()->startOfWeek()->subWeeks($i)->endOfWeek();
            $label = $start->format('d M') . ' - ' . $end->format('d M');
            $weekLabels[] = $label;
            $weekData[]   = \App\Models\Absensi::whereBetween('waktu_hadir', [$start, $end])->count();
        }

        return view('dashboard', compact('totalJemaat', 'totalJadwal', 'totalAbsensi', 'weekLabels', 'weekData'));
    })->name('dashboard');

    // CRUD Jadwal Ibadah
    Route::resource('/admin/jadwal', JadwalIbadahController::class)->names([
        'index'   => 'jadwal.index',
        'create'  => 'jadwal.create',
        'store'   => 'jadwal.store',
        'show'    => 'jadwal.show',
        'edit'    => 'jadwal.edit',
        'update'  => 'jadwal.update',
        'destroy' => 'jadwal.destroy',
    ]);

    // CRUD Absensi
    Route::resource('/admin/absensi', AbsensiController::class)->names([
        'index'   => 'absensi.index',
        'create'  => 'absensi.create',
        'store'   => 'absensi.store',
        'show'    => 'absensi.show',
        'edit'    => 'absensi.edit',
        'update'  => 'absensi.update',
        'destroy' => 'absensi.destroy',
    ]);

    // CRUD Keuangan (full akses untuk admin/superadmin)
    Route::resource('/admin/keuangan', KeuanganController::class)->names([
        'index'   => 'keuangan.index',
        'create'  => 'keuangan.create',
        'store'   => 'keuangan.store',
        'show'    => 'keuangan.show',
        'edit'    => 'keuangan.edit',
        'update'  => 'keuangan.update',
        'destroy' => 'keuangan.destroy',
    ]);
});

// ─────────────────────────────────────────────────────────────────────────────
// Jemaat (Anggota) — Hanya role 'anggota'
// ─────────────────────────────────────────────────────────────────────────────
Route::middleware(['auth', 'role:anggota'])->group(function () {

    // Dashboard Jemaat
    Route::get('/jemaat/dashboard', [JemaatController::class, 'dashboard'])->name('jemaat.dashboard');

    // Ringkasan Keuangan (read-only, hanya total/saldo)
    Route::get('/jemaat/keuangan', [KeuanganController::class, 'ringkasan'])->name('jemaat.keuangan');
});

require __DIR__.'/auth.php';