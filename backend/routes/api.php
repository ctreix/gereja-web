<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BeritaController;
use App\Http\Controllers\GaleriAlbumController;
use App\Http\Controllers\GaleriFotoController;
use App\Http\Controllers\RenunganController;
use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\PengaturanWebsiteController;
use App\Http\Controllers\KomisiController;
use App\Http\Controllers\LaporanKeuanganController;
use App\Http\Controllers\ProfileController;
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
Route::post('/login',    [AuthenticatedSessionController::class, 'store']);

// Public: content lists that anyone can view
Route::get('/jadwal',              [JadwalIbadahController::class, 'index']);
Route::get('/berita',              [BeritaController::class, 'index']);
Route::get('/berita/{berita}',       [BeritaController::class, 'show']);
Route::get('/galeri',              [GaleriAlbumController::class, 'index']);
Route::get('/galeri/{galeriAlbum}',    [GaleriAlbumController::class, 'show']);
Route::get('/komisi',              [KomisiController::class, 'index']);
Route::get('/komisi/{komisi}',       [KomisiController::class, 'show']);
Route::get('/renungan',            [RenunganController::class, 'index']);
Route::get('/renungan/{renungan}',   [RenunganController::class, 'show']);
Route::get('/jadwal/{jadwal}',       [JadwalIbadahController::class, 'show']);
Route::get('/laporan-keuangan',    [LaporanKeuanganController::class, 'index']);
Route::get('/pengaturan-website',  [PengaturanWebsiteController::class, 'show']);

// ─── Authenticated Routes ────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
    Route::get('/user',    [UserController::class, 'currentUser']);

    // Profile
    Route::get('/profile',    [ProfileController::class, 'edit']);
    Route::patch('/profile',  [ProfileController::class, 'update']);
    Route::delete('/profile', [ProfileController::class, 'destroy']);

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

        // Renungan - CRUD
        Route::apiResource('/renungan', RenunganController::class);

        // Galeri Albums - CRUD
        Route::apiResource('/galeri', GaleriAlbumController::class);

        // Galeri Photos - nested
        Route::get('/galeri-foto', [GaleriFotoController::class, 'index']);
        Route::post('/galeri-foto', [GaleriFotoController::class, 'store']);
        Route::put('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'update']);
        Route::post('/galeri-foto/reorder', [GaleriFotoController::class, 'reorder']);
        Route::delete('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'destroy']);

        // Laporan Keuangan - CRUD
        Route::apiResource('/laporan-keuangan', LaporanKeuanganController::class);

        // Users list for admin
        Route::get('/users', [UserController::class, 'index']);

        // Pengaturan Website
        Route::get('/pengaturan-website', [PengaturanWebsiteController::class, 'show']);
        Route::post('/pengaturan-website', [PengaturanWebsiteController::class, 'update']);
        Route::post('/pengaturan-website/upload-logo', [PengaturanWebsiteController::class, 'uploadLogo']);
        Route::post('/pengaturan-website/upload-hero', [PengaturanWebsiteController::class, 'uploadHero']);
    });
});
