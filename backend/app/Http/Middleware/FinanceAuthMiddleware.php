<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

/**
 * FinanceAuth — proteksi endpoint laporan keuangan.
 *
 * Hanya menerima finance token (Authorization: Bearer) pendek dari
 * /api/finance/login — TERPISAH dari session admin (tidak membuat cookie).
 *
 * Alasan fallback session admin dihapus (2026-08-04):
 *   - Preview landing page kini SELALU terkunci (statis, tidak fetch data).
 *   - Halaman /laporan-keuangan hanya memakai financeApi (Bearer token).
 *   - Admin panel memakai route /admin/laporan-keuangan (role:admin) sendiri.
 *   Jadi tidak ada jalur frontend yang memanggil endpoint ini via session.
 *
 * Jika token tidak ada / tidak valid → 401.
 */
class FinanceAuthMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->bearerToken();
        if ($token) {
            $accessToken = PersonalAccessToken::findToken($token);

            if (
                $accessToken
                && $accessToken->can('finance')
                && $accessToken->tokenable instanceof \App\Models\User
                && (!$accessToken->expires_at || $accessToken->expires_at->isFuture())
            ) {
                // Set user untuk request ini — TANPA membuat session cookie.
                Auth::setUser($accessToken->tokenable);
                return $next($request);
            }

            abort(401, 'Unauthenticated.');
        }

        abort(401, 'Unauthenticated.');
    }
}
