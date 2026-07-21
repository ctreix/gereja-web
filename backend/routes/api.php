<?php

use App\Http\Controllers\AbsensiController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\JemaatController;
use App\Http\Controllers\KeuanganController;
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

// ─── Public Routes ───────────────────────────────────────────────────────────
Route::post('/register', [RegisteredUserController::class, 'store']);
Route::post('/login',    [AuthenticatedSessionController::class, 'store']);

// Public: jadwal ibadah can be viewed without login (for the welcome page)
Route::get('/jadwal', [JadwalIbadahController::class, 'index']);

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
        Route::get('/jemaat/keuangan',  [KeuanganController::class, 'ringkasan']);
    });

    // ─── Admin Routes ─────────────────────────────────────────────────────────
    Route::middleware('role:admin,superadmin,keuangan,audit')->prefix('admin')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'dashboard']);

        // Jadwal Ibadah - CRUD
        Route::apiResource('/jadwal', JadwalIbadahController::class);

        // Absensi - CRUD (only store, index, create, destroy)
        Route::get('/absensi',           [AbsensiController::class, 'index']);
        Route::get('/absensi/form-data', [AbsensiController::class, 'create']);
        Route::post('/absensi',          [AbsensiController::class, 'store']);
        Route::delete('/absensi/{absensi}', [AbsensiController::class, 'destroy']);

        // Keuangan - CRUD
        Route::apiResource('/keuangan', KeuanganController::class);
    });
});
