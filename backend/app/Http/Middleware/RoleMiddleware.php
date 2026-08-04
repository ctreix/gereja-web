<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle role-based access control.
     *
     * Admin users can access any route regardless of required roles.
     * Non-admin users must have one of the specified roles.
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!auth()->check()) {
            abort(403, 'Maaf, Anda tidak memiliki hak akses untuk halaman ini.');
        }

        // Cegah token non-admin (mis. token pendek finance) mengakses route admin.
        // Sanctum guard menerima PAT apa pun; hanya session admin atau token
        // dengan ability 'admin' yang boleh melewati role admin.
        if ($request->bearerToken()) {
            $token = auth()->user()?->currentAccessToken();
            if (!$token || !$token->can('admin')) {
                abort(403, 'Maaf, Anda tidak memiliki hak akses untuk halaman ini.');
            }
        }

        $userRole = auth()->user()->role;

        // Admin dapat mengakses seluruh route
        if ($userRole === 'admin') {
            return $next($request);
        }

        // Non-admin harus memiliki role yang sesuai
        if (!in_array($userRole, $roles)) {
            abort(403, 'Maaf, Anda tidak memiliki hak akses untuk halaman ini.');
        }

        return $next($request);
    }
}