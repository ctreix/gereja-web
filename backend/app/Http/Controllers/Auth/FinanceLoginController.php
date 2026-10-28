<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

/**
 * FinanceLoginController — login khusus halaman Laporan Keuangan.
 *
 * Beda dengan login admin biasa (session, /api/login):
 *   - Memakai Auth::validate() → TIDAK membuat session cookie.
 *   - Kredensial = USERNAME + password — sama seperti admin login;
 *     email bukan credential untuk jenis akun apa pun.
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
        // Username disimpan lowercase (store member & backfill migration) —
        // samakan input login agar konsisten (MySQL & SQLite).
        $request->merge([
            'username' => Str::lower(trim((string) $request->input('username', ''))),
        ]);

        $validated = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        // Validasi kredensial TANPA login session.
        // Guard 'web' dieksplisitkan: Auth::validate() tanpa guard mengikuti
        // default guard, yang bisa berubah jadi 'sanctum' (RequestGuard) di
        // konteks test actingAs('sanctum') → error "Undefined array key request".
        // SessionGuard::validate hanya memeriksa kredensial — tidak membuat session.
        if (!Auth::guard('web')->validate($validated)) {
            throw ValidationException::withMessages([
                'username' => trans('auth.failed'),
            ]);
        }

        $user = User::where('username', $validated['username'])->firstOrFail();

        $ttlMinutes = (int) config('sanctum.finance_token_ttl', 60);
        $expiresAt = now()->addMinutes($ttlMinutes);

        $token = $user->createToken(self::TOKEN_NAME, [self::TOKEN_ABILITY], $expiresAt);

        return response()->json([
            'message'    => 'Login berhasil.',
            'token'      => $token->plainTextToken,
            'expires_at' => $expiresAt->toISOString(),
            // Untuk sapaan "Selamat datang, [nama]" di halaman laporan (revisi 2026-10-26)
            'nama'       => $user->name,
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
