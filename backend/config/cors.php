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

    'allowed_origins' => [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /**
     * Dibutuhkan untuk Sanctum cookie-based auth (SPA).
     */
    'supports_credentials' => true,

];
