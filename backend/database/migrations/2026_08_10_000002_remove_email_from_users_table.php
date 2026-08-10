<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Hapus dependency EMAIL dari sistem user secara menyeluruh.
     *
     * Arsitektur target: USERNAME adalah identifier akun, PASSWORD adalah
     * credential. Email tidak lagi menjadi atribut akun sama sekali.
     *
     * Keamanan data:
     *   - Tidak menghapus user / mengubah password / role / token.
     *   - Backfill username dari email untuk akun existing yang belum punya
     *     username (mis. admin lama admin@dscmbatu.org → 'admin') — TANPA
     *     backfill, akun existing tidak akan bisa login setelah kolom email
     *     dihapus. Ini alasan teknis yang jelas (bukan asal pindah).
     *   - Kolom `username` dijadikan NOT NULL (identifier wajib).
     */
    public function up(): void
    {
        // 1) Backfill username untuk baris yang hanya punya email.
        //    Prioritas: jangan sampai username hasil backfill duplikat/konflik
        //    dengan username yang sudah ada.
        $rows = DB::table('users')
            ->whereNull('username')
            ->whereNotNull('email')
            ->orderBy('id')
            ->get(['id', 'email']);

        $taken = DB::table('users')->whereNotNull('username')->pluck('username')->all();

        foreach ($rows as $row) {
            $base = Str::lower(trim(Str::before($row->email, '@')));
            $base = preg_replace('/[^a-z0-9._-]/', '', $base) ?: 'user';
            $username = $base;
            $i = 1;
            while (in_array($username, $taken, true)) {
                $username = $base . '_' . ($i++);
            }
            $taken[] = $username;

            DB::table('users')->where('id', $row->id)->update(['username' => $username]);
        }

        // 1b) Safety net: baris tanpa email DAN tanpa username (mis. dibuat via
        //     tinker setelah migration sebelumnya) — beri username fallback agar
        //     NOT NULL di langkah 4 tidak gagal.
        $nulls = DB::table('users')->whereNull('username')->pluck('id');
        foreach ($nulls as $id) {
            $username = 'user';
            $i = 1;
            while (in_array($username, $taken, true)) {
                $username = 'user_' . ($i++);
            }
            $taken[] = $username;

            DB::table('users')->where('id', $id)->update(['username' => $username]);
        }

        // 2) Lepas index unik email secara eksplisit. (MySQL melepasnya otomatis
        //    saat kolom di-drop, tapi SQLite menolak dropColumn bila index masih
        //    mereferensikan kolom: "error in index users_email_unique after drop".)
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['email']);
        });

        // 3) Drop kolom email & email_verified_at.
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['email', 'email_verified_at']);
        });

        // 4) Username kini identifier wajib → NOT NULL.
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Email tidak bisa dipulihkan datanya — kembalikan sebagai nullable.
            $table->string('email')->nullable()->after('name');
            $table->timestamp('email_verified_at')->nullable();
            $table->string('username')->nullable()->change();
        });
    }
};
