<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Development localhost-only: satu-satunya origin yang diizinkan adalah
    | Vite dev server. Di development, request API melewati proxy Vite
    | (sama-origin), namun konfigurasi ini tetap dipertahankan untuk kasus
    | akses langsung dari frontend ke backend.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    /*
    |--------------------------------------------------------------------------
    | Allowed Origins
    |--------------------------------------------------------------------------
    |
    | Daftar origin (dipisah koma) yang diizinkan mengakses API secara
    | cross-origin. Default = origin development Vite. Di production set
    | CORS_ALLOWED_ORIGINS di .env, contoh:
    |
    |   CORS_ALLOWED_ORIGINS=https://gereja.example.com,https://admin.example.com
    |
    | Nilai kosong setelah array_filter dibuang (hindari origin "" di list).
    |
    */

    // Fallback ke origin dev bila var tidak diset ATAU dikosongkan —
    // array kosong = tidak ada origin yang diizinkan (CORS mati diam-diam).
    'allowed_origins' => array_filter(explode(',', env('CORS_ALLOWED_ORIGINS') ?: 'http://localhost:5173,http://127.0.0.1:5173')),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /**
     * Dibutuhkan untuk Sanctum cookie-based auth (SPA).
     */
    'supports_credentials' => true,

];
