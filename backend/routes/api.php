<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\BeritaController;
use App\Http\Controllers\GaleriAlbumController;
use App\Http\Controllers\GaleriFotoController;
use App\Http\Controllers\JadwalIbadahController;
use App\Http\Controllers\JadwalKomisiController;
use App\Http\Controllers\InformasiGerejaController;
use App\Http\Controllers\KomisiController;
use App\Http\Controllers\KunjunganController;
use App\Http\Controllers\LaporanKeuanganController;
use App\Http\Controllers\PengurusController;
use App\Http\Controllers\BidangController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\FinanceLoginController;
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

// Finance login — token pendek TERPISAH dari session admin (tidak set cookie session)
// throttle:5,1 = maks 5 percobaan per menit (cegah brute force)
Route::post('/finance/login', [FinanceLoginController::class, 'store'])->middleware('throttle:5,1');
Route::post('/finance/logout', [FinanceLoginController::class, 'destroy']);

// Route 'login' (GET) — redirect target saat unauthenticated oleh auth:sanctum
// no-store: respons 401 ini tidak boleh di-cache (mencegah 401 basi).
Route::get('/login', function () {
    return response()->json(['message' => 'Silakan login terlebih dahulu.'], 401);
})->name('login')->middleware('no-store');

// Statistik pengunjung — dicatat web publik tiap pindah halaman (tanpa cookie).
// Middleware Sanctum stateful dilepas: tidak perlu session/CSRF, dan tidak
// membuat baris session baru untuk setiap pengunjung.
Route::post('/kunjungan', [KunjunganController::class, 'catat'])
    ->withoutMiddleware(\Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class)
    ->middleware('throttle:60,1');

// Public: content lists that anyone can view
// Semua konten publik bersifat dinamis (dikelola admin) → no-store agar
// browser/proxy tidak pernah menampilkan data basi — konsisten dengan
// endpoint laporan keuangan & pola refetch-on-focus di halaman publik.
Route::middleware('no-store')->group(function () {
    Route::get('/jadwal',              [JadwalIbadahController::class, 'index']);
    Route::get('/jadwal-komisi',       [JadwalKomisiController::class, 'index']);
    Route::get('/berita',              [BeritaController::class, 'index']);
    Route::get('/berita/{berita}',       [BeritaController::class, 'show']);
    Route::get('/galeri',              [GaleriAlbumController::class, 'index']);
    Route::get('/galeri/{galeriAlbum}',    [GaleriAlbumController::class, 'show']);
    Route::get('/komisi',              [KomisiController::class, 'index']);
    Route::get('/komisi/{komisi}',       [KomisiController::class, 'show']);
    Route::get('/jadwal/{jadwal}',       [JadwalIbadahController::class, 'show']);
    Route::get('/informasi-gereja', [InformasiGerejaController::class, 'show']);

    // Struktur Organisasi (landing page)
    Route::get('/pengurus',            [PengurusController::class, 'index']);
    Route::get('/pengurus/{pengurus}',   [PengurusController::class, 'show']);
    Route::get('/bidang',              [BidangController::class, 'index']);
    Route::get('/bidang/{bidang}',       [BidangController::class, 'show']);
});

// ─── Authenticated Routes ────────────────────────────────────────────────────
// no-store di group terluar: SEMUA route terautentikasi (termasuk seluruh GET
// admin: dashboard, jadwal, berita, komisi, galeri, pengurus, bidang, users,
// informasi-gereja, laporan-keuangan) terhindar dari cache
// browser/proxy — konsistensi penuh dengan konten publik. Middleware hanya
// memasang header pada GET/HEAD (lihat NoStoreCache).
Route::middleware(['auth:sanctum', 'no-store'])->group(function () {

    // Auth
    Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
    Route::get('/user',    [UserController::class, 'currentUser']);

    // ─── Laporan Keuangan (HANYA finance token) ─────────────────────────────
    // Proteksi: FinanceAuthMiddleware — hanya menerima token pendek finance
    // (Authorization: Bearer dari /api/finance/login). Preview landing tidak
    // lagi fetch endpoint ini (selalu terkunci), jadi tidak ada jalur session.
    // Custom routes (chart/years) didaftarkan SEBELUM route model binding {laporanKeuangan}.
    // (no-store sudah tercakup group terluar auth:sanctum — tidak didaftarkan lagi di sini.)
    Route::middleware('finance-auth')->group(function () {
        Route::get('/laporan-keuangan',    [LaporanKeuanganController::class, 'index']);
        Route::get('/laporan-keuangan/chart', [LaporanKeuanganController::class, 'chartData']);
        Route::get('/laporan-keuangan/years', [LaporanKeuanganController::class, 'availableYears']);
        Route::get('/laporan-keuangan/{laporanKeuangan}', [LaporanKeuanganController::class, 'show']);
        // Lampiran PDF resmi — file di disk privat, hanya lewat token finance
        Route::get('/laporan-keuangan/{laporanKeuangan}/lampiran', [LaporanKeuanganController::class, 'unduhLampiran']);
    });

    // ─── Admin Routes ─────────────────────────────────────────────────────────
    Route::middleware('role:admin')->prefix('admin')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/statistik-pengunjung', [KunjunganController::class, 'statistik']);
        Route::get('/statistik-pengunjung/rekap', [KunjunganController::class, 'rekap']);

        // Jadwal Ibadah - CRUD
        Route::apiResource('/jadwal', JadwalIbadahController::class);

        // Jadwal Komisi - CRUD
        // NOTE: controller memakai `string $id` + findOrFail (bukan route model
        // binding), sehingga parameter resource 'jadwal-komisi' aman — tidak
        // terkena bug class binding (lihat RouteBindingCrudTest).
        Route::apiResource('/jadwal-komisi', JadwalKomisiController::class);

        // Berita - CRUD
        // NOTE: ->parameters() wajib. Str::singular('berita') menghasilkan 'beritum'
        // (inflector Inggris) — tidak cocok dengan `Berita $berita` → binding gagal → silent no-op.
        Route::apiResource('/berita', BeritaController::class)->parameters(['berita' => 'berita']);

        // Komisi - CRUD
        Route::apiResource('/komisi', KomisiController::class);

        // Galeri Albums - CRUD
        // NOTE: ->parameters() wajib agar param route 'galeriAlbum' cocok dengan `GaleriAlbum $galeriAlbum`.
        Route::apiResource('/galeri', GaleriAlbumController::class)->parameters(['galeri' => 'galeriAlbum']);

        // Galeri Photos - nested
        Route::post('/galeri-foto', [GaleriFotoController::class, 'store']);
        Route::put('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'update']);
        Route::post('/galeri-foto/reorder', [GaleriFotoController::class, 'reorder']);
        Route::delete('/galeri-foto/{galeriFoto}', [GaleriFotoController::class, 'destroy']);

        // Laporan Keuangan - CRUD
        // Custom routes BEFORE apiResource agar tidak ketangkap sebagai model ID
        // (no-store sudah tercakup group terluar auth:sanctum — tidak didaftarkan lagi per-route.)
        Route::get('/laporan-keuangan/chart', [LaporanKeuanganController::class, 'chartData']);
        Route::get('/laporan-keuangan/years', [LaporanKeuanganController::class, 'availableYears']);
        Route::apiResource('/laporan-keuangan', LaporanKeuanganController::class);
        // Lampiran PDF laporan resmi bendahara (revisi klien 2026-10-22)
        Route::post('/laporan-keuangan/{laporanKeuangan}/lampiran', [LaporanKeuanganController::class, 'unggahLampiran']);
        Route::get('/laporan-keuangan/{laporanKeuangan}/lampiran', [LaporanKeuanganController::class, 'unduhLampiran']);
        Route::delete('/laporan-keuangan/{laporanKeuangan}/lampiran', [LaporanKeuanganController::class, 'hapusLampiran']);

        // Users / Member management (akun akses Laporan Keuangan) — admin only.
        // Semua endpoint wajib role:admin (group terluar) + validasi server-side;
        // password tidak pernah dikembalikan (User::$hidden).
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::put('/users/{user}/password', [UserController::class, 'updatePassword']);

        // Informasi Gereja
        Route::get('/informasi-gereja', [InformasiGerejaController::class, 'show']);
        Route::post('/informasi-gereja', [InformasiGerejaController::class, 'update']);

        // Pengurus - CRUD
        // NOTE: ->parameters() wajib. Str::singular('pengurus') menghasilkan 'penguru'
        // — tidak cocok dengan `Pengurus $pengurus` → binding gagal → silent no-op.
        // Reorder (tombol naik/turun) — wajib sebelum apiResource agar tidak
        // tertangkap route param {pengurus}.
        Route::post('/pengurus/reorder', [PengurusController::class, 'reorder']);
        Route::apiResource('/pengurus', PengurusController::class)->parameters(['pengurus' => 'pengurus']);

        // Bidang - CRUD
        Route::apiResource('/bidang', BidangController::class);

    });
});
