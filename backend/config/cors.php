<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | For Sanctum stateful SPA (cookie-based auth), supports_credentials MUST
    | be true, and the frontend URL must be listed in allowed_origins.
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:5173', // Vite dev server (React)
        'http://localhost:3000', // Alternate dev port
        env('FRONTEND_URL', 'http://localhost:5173'),
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    /**
     * IMPORTANT: must be true for Sanctum cookie-based auth to work
     * when frontend and backend are on different ports/subdomains.
     */
    'supports_credentials' => true,

];
