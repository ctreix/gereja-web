<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BeritaController;
use App\Http\Controllers\GaleriAlbumController;
use App\Http\Controllers\GaleriFotoController;
use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\PengaturanWebsiteController;
use App\Http\Controllers\KomisiController;
use App\Http\Controllers\LaporanKeuanganController;
use App\Http\Controllers\PengurusController;
use App\Http\Controllers\BidangController;
use App\Http\Controllers\AnggotaBidangController;
use App\Http\Controllers\OrganisasiController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Gereja Web
|--------------------------------------------------------------------------
|
| All routes return JSON. Authentication is handled via Sanctum
| (Stateful cookie-based session for same-domain SPA).
|
*/

// ─── Public Routes (no auth required) ────────────────────────────────────────

// Route login POST — untuk login form
Route::post('/login', [AuthenticatedSessionController::class, 'store']);

// Route 'login' (GET) — redirect target saat unauthenticated oleh auth:sanctum
Route::get('/login', function () {
    return response()->json(['message' => 'Silakan login terlebih dahulu.'], 401);
})->name('login');

// Public: content lists that anyone can view
Route::get('/jadwal',              [JadwalIbadahController::class, 'index']);
Route::get('/berita',              [BeritaController::class, 'index']);
Route::get('/berita/{berita}',       [BeritaController::class, 'show']);
Route::get('/galeri',              [GaleriAlbumController::class, 'index']);
Route::get('/galeri/{galeriAlbum}',    [GaleriAlbumController::class, 'show']);
Route::get('/komisi',              [KomisiController::class, 'index']);
Route::get('/komisi/{komisi}',       [KomisiController::class, 'show']);
Route::get('/jadwal/{jadwal}',       [JadwalIbadahController::class, 'show']);
Route::get('/laporan-keuangan',    [LaporanKeuanganController::class, 'index']);
Route::get('/laporan-keuangan/chart', [LaporanKeuanganController::class, 'chartData']);
Route::get('/laporan-keuangan/years', [LaporanKeuanganController::class, 'availableYears']);
Route::get('/laporan-keuangan/{laporanKeuangan}', [LaporanKeuanganController::class, 'show']);
Route::get('/pengaturan-website',  [PengaturanWebsiteController::class, 'show']);

// Struktur Organisasi (landing page)
Route::get('/pengurus',            [PengurusController::class, 'index']);
Route::get('/pengurus/{pengurus}',   [PengurusController::class, 'show']);
Route::get('/bidang',              [BidangController::class, 'index']);
Route::get('/bidang/{bidang}',       [BidangController::class, 'show']);
Route::get('/organisasi',          [OrganisasiController::class, 'index']);

// ─── Authenticated Routes ────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
    Route::get('/user',    [UserController::class, 'currentUser']);

    // ─── Admin Routes ─────────────────────────────────────────────────────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        // Jadwal Ibadah - CRUD
        Route::apiResource('/jadwal', JadwalIbadahController::class);

        // Berita - CRUD
        Route::apiResource('/berita', BeritaController::class);

        // Komisi - CRUD
        Route::apiResource('/komisi', KomisiController::class);

        // Galeri Albums - CRUD
        Route::apiResource('/galeri', GaleriAlbumController::class);

        // Galeri Photos - nested
        Route::get('/galeri-foto', [GaleriFotoController::class, 'index']);
        Route::post('/galeri-foto', [GaleriFotoController::class, 'store']);
        Route::put('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'update']);
        Route::post('/galeri-foto/reorder', [GaleriFotoController::class, 'reorder']);
        Route::delete('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'destroy']);

        // Laporan Keuangan - CRUD
        // Custom routes BEFORE apiResource agar tidak ketangkap sebagai model ID
        Route::get('/laporan-keuangan/chart', [LaporanKeuanganController::class, 'chartData']);
        Route::get('/laporan-keuangan/years', [LaporanKeuanganController::class, 'availableYears']);
        Route::apiResource('/laporan-keuangan', LaporanKeuanganController::class);

        // Users list for admin
        Route::get('/users', [UserController::class, 'index']);

        // Pengaturan Website
        Route::get('/pengaturan-website', [PengaturanWebsiteController::class, 'show']);
        Route::post('/pengaturan-website', [PengaturanWebsiteController::class, 'update']);
        Route::post('/pengaturan-website/upload-logo', [PengaturanWebsiteController::class, 'uploadLogo']);
        Route::post('/pengaturan-website/upload-hero', [PengaturanWebsiteController::class, 'uploadHero']);

        // Pengurus - CRUD
        Route::apiResource('/pengurus', PengurusController::class);
        Route::get('/pengurus/all', [PengurusController::class, 'index']); // fallback via all

        // Bidang - CRUD
        Route::apiResource('/bidang', BidangController::class);

        // Anggota Bidang - CRUD
        Route::get('/anggota-bidang', [AnggotaBidangController::class, 'index']);
        Route::post('/anggota-bidang', [AnggotaBidangController::class, 'store']);
        Route::put('/anggota-bidang/{anggotaBidang}', [AnggotaBidangController::class, 'update']);
        Route::delete('/anggota-bidang/{anggotaBidang}', [AnggotaBidangController::class, 'destroy']);
    });
});
