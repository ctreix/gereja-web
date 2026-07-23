<?php

use App\Http\Controllers\AbsensiController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\ArtikelController;
use App\Http\Controllers\BeritaController;
use App\Http\Controllers\GaleriAlbumController;
use App\Http\Controllers\GaleriFotoController;
use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\JemaatController;
use App\Http\Controllers\KomisiController;
use App\Http\Controllers\LaporanKeuanganController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\RegisteredUserController;
use Illuminate\Http\Request;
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
Route::post('/register', [RegisteredUserController::class, 'store']);
Route::post('/login',    [AuthenticatedSessionController::class, 'store']);

// Public: content lists that anyone can view
Route::get('/jadwal',              [JadwalIbadahController::class, 'index']);
Route::get('/berita',              [BeritaController::class, 'index']);
Route::get('/artikel',             [ArtikelController::class, 'index']);
Route::get('/galeri',              [GaleriAlbumController::class, 'index']);
Route::get('/galeri/{galeriAlbum}',    [GaleriAlbumController::class, 'show']);
Route::get('/komisi',              [KomisiController::class, 'index']);
Route::get('/laporan-keuangan',    [LaporanKeuanganController::class, 'index']);

// ─── Authenticated Routes ────────────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
    Route::get('/user',    fn (Request $request) => response()->json($request->user()));

    // Profile
    Route::get('/profile',    [ProfileController::class, 'edit']);
    Route::patch('/profile',  [ProfileController::class, 'update']);
    Route::delete('/profile', [ProfileController::class, 'destroy']);

    // ─── Jemaat (anggota) Routes ──────────────────────────────────────────────
    Route::middleware('role:anggota')->group(function () {
        Route::get('/jemaat/dashboard', [JemaatController::class, 'dashboard']);
    });

    // ─── Admin Routes ─────────────────────────────────────────────────────────
    Route::middleware('role:admin,superadmin,keuangan,audit')->prefix('admin')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        // Jadwal Ibadah - CRUD
        Route::apiResource('/jadwal', JadwalIbadahController::class);

        // Absensi - CRUD
        Route::get('/absensi',              [AbsensiController::class, 'index']);
        Route::get('/absensi/form-data',    [AbsensiController::class, 'create']);
        Route::post('/absensi',             [AbsensiController::class, 'store']);
        Route::delete('/absensi/{absensi}', [AbsensiController::class, 'destroy']);

        // Berita - CRUD
        Route::apiResource('/berita', BeritaController::class);

        // Artikel - CRUD
        Route::apiResource('/artikel', ArtikelController::class);

        // Komisi - CRUD
        Route::apiResource('/komisi', KomisiController::class);

        // Galeri Albums - CRUD
        Route::apiResource('/galeri', GaleriAlbumController::class);

        // Galeri Photos - nested
        Route::get('/galeri-foto', [GaleriFotoController::class, 'index']);
        Route::post('/galeri-foto', [GaleriFotoController::class, 'store']);
        Route::delete('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'destroy']);

        // Laporan Keuangan - CRUD
        Route::apiResource('/laporan-keuangan', LaporanKeuanganController::class);

        // Users list for admin
        Route::get('/users', function (Request $request) {
            return response()->json(\App\Models\User::select('id', 'name', 'email', 'role')->get());
        });
    });
});
