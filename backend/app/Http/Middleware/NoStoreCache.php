<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * NoStoreCache — cegah penyimpanan respons API oleh browser/proxy.
 *
 * Diterapkan pada semua endpoint Laporan Keuangan (publik & admin).
 * GET JSON tanpa header cache bisa disimpan sementara oleh browser/proxy,
 * sehingga klien berisiko menampilkan data basi setelah ada perubahan dari
 * panel admin. Header ini memastikan klien selalu menerima data terbaru.
 */
class NoStoreCache
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Header hanya perlu untuk respons yang berpotensi di-cache (GET/HEAD).
        // POST/PUT/DELETE tidak pernah di-cache browser — header di sana hanya
        // menambah noise. getMethod() = metode HTTP asli (bukan spoofing _method).
        if (in_array($request->getMethod(), ['GET', 'HEAD'], true)) {
            $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
            $response->headers->set('Pragma', 'no-cache');
            $response->headers->set('Expires', '0');
        }

        return $response;
    }
}
