<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

/**
 * FinanceLoginController — login khusus halaman Laporan Keuangan.
 *
 * Beda dengan login admin biasa:
 *   - Memakai Auth::validate() → TIDAK membuat session cookie.
 *   - Mengeluarkan token Sanctum pendek (ability 'finance') yang disimpan
 *     frontend di memory (bukan cookie) dan dikirim via Authorization header.
 *   - Logout = revoke token → session admin TIDAK tersentuh.
 *
 * Token TTL default 60 menit, bisa diubah via env FINANCE_TOKEN_TTL.
 */
class FinanceLoginController extends Controller
{
    /** Nama token & ability yang digunakan. */
    public const TOKEN_NAME = 'finance';
    public const TOKEN_ABILITY = 'finance';

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email'    => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        // Validasi kredensial TANPA login session.
        if (!Auth::validate($validated)) {
            throw ValidationException::withMessages([
                'email' => trans('auth.failed'),
            ]);
        }

        $user = User::where('email', $validated['email'])->firstOrFail();

        $ttlMinutes = (int) env('FINANCE_TOKEN_TTL', 60);
        $expiresAt = now()->addMinutes($ttlMinutes);

        $token = $user->createToken(self::TOKEN_NAME, [self::TOKEN_ABILITY], $expiresAt);

        return response()->json([
            'message'    => 'Login berhasil.',
            'token'      => $token->plainTextToken,
            'expires_at' => $expiresAt->toISOString(),
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $token = $request->bearerToken();
        if ($token) {
            $accessToken = PersonalAccessToken::findToken($token);
            // Hapus token — bisa null jika sudah expire/revoke.
            $accessToken?->delete();
        }

        return response()->json(['message' => 'Logout berhasil.']);
    }
}
