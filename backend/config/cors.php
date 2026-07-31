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
        // In production, set FRONTEND_URL and ADMIN_URL to your frontend URLs
        // In development, it defaults to http://localhost:5173 (Vite dev server)
        env('FRONTEND_URL', 'http://localhost:5173'),
        env('ADMIN_URL'), // e.g. https://admin.dscmbatu.org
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
