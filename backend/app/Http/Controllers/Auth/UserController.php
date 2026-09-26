<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Return the currently authenticated user.
     */
    public function currentUser(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }

    /**
     * Return a list of all users (admin only).
     *
     * Email tidak lagi menjadi atribut akun — hanya name, username, role.
     * Password dijamin TIDAK pernah ikut ter-serialize (User::$hidden).
     */
    public function index(): JsonResponse
    {
        // Urut: role alphabetically ('admin' < 'member') lalu terbaru dulu.
        // (Hindari FIELD() MySQL — test pakai SQLite.)
        return response()->json(
            User::orderBy('role')
                ->orderBy('created_at', 'desc')
                ->get(['id', 'name', 'username', 'role', 'created_at'])
        );
    }

    /**
     * Create a new member account (admin only).
     *
     * Member login ke Laporan Keuangan memakai USERNAME + password — email
     * tidak wajib. Password di-hash (cast 'hashed' di model + Hash::make) dan
     * tidak pernah dikembalikan dalam respons.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'username' => [
                'required', 'string', 'max:100',
                'regex:/^[a-zA-Z0-9._-]+$/',
                Rule::unique('users', 'username'),
            ],
            'password' => ['required', 'string', 'min:8'],
        ], [
            'username.unique' => 'Username sudah digunakan. Pilih username yang lain.',
            'username.regex'  => 'Username hanya boleh berisi huruf, angka, titik, garis bawah (_), atau tanda hubung (-).',
            'password.min'    => 'Password minimal 8 karakter.',
        ]);

        // Normalisasi: username case-insensitive agar tidak ada duplikat
        // "Budi" vs "budi" yang lolos unique index MySQL (case-sensitive).
        $validated['username'] = Str::lower(trim($validated['username']));
        $validated['password'] = Hash::make($validated['password']);
        $validated['role']     = 'member';

        try {
            $user = User::create($validated);
        } catch (\Illuminate\Database\QueryException $e) {
            // Safety net race condition / normalisasi case — unique index username
            // di level DB. Alihkan ke 422 dengan pesan yang sama seperti validasi.
            $this->rethrowUniqueViolation($e, 'username', 'Username sudah digunakan. Pilih username yang lain.');
        }

        return response()->json([
            'message' => 'Member berhasil ditambahkan.',
            'data'    => $user,
        ], 201);
    }

    /**
     * Delete a member account (admin only).
     *
     * Pengaman:
     *   - Tidak bisa menghapus akun ber-role admin.
     *   - Tidak bisa menghapus akun sendiri (mencegah kehilangan akses admin).
     *   - Semua token Sanctum (termasuk token finance aktif) di-revoke
     *     eksplisit, sehingga token lama tidak bisa dipakai lagi.
     */
    public function destroy(Request $request, User $user): JsonResponse
    {
        // Cek diri sendiri DULU: admin menghapus dirinya sendiri adalah kasus
        // paling berbahaya (kehilangan akses admin) → 422 pesan jelas.
        if ($user->id === $request->user()->id) {
            throw ValidationException::withMessages([
                'user' => 'Anda tidak dapat menghapus akun Anda sendiri.',
            ]);
        }

        if ($user->role === 'admin') {
            abort(403, 'Tidak dapat menghapus akun administrator.');
        }

        // Revoke SEMUA token (finance & lainnya) sebelum hapus — token lama
        // tidak dapat digunakan lagi meskipun tersimpan di memory frontend.
        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Member berhasil dihapus.']);
    }

    /**
     * Reset password member (admin only).
     *
     * Password baru di-hash dan tidak pernah dikembalikan. Semua token aktif
     * di-revoke agar sesi finance lama langsung mati (kredensial lama tidak
     * bisa dipakai lagi).
     */
    public function updatePassword(Request $request, User $user): JsonResponse
    {
        // Selaras dengan destroy() & UI ("Dilindungi"): akun admin tidak dikelola lewat endpoint member.
        if ($user->role === 'admin') {
            abort(403, 'Tidak dapat mereset password akun administrator.');
        }

        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8'],
        ], [
            'password.min' => 'Password minimal 8 karakter.',
        ]);

        $user->password = Hash::make($validated['password']);
        $user->save();

        // Token lama tidak boleh dipakai lagi setelah password diganti.
        $user->tokens()->delete();

        return response()->json(['message' => 'Password member berhasil direset.']);
    }
}
