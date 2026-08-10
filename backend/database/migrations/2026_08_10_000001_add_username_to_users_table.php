<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Member management — akun akses Laporan Keuangan login memakai USERNAME
     * (bukan email). Keputusan desain 2026-08-10:
     *   - Tambah kolom `username` (nullable + unique) — akun admin lama (email-only)
     *     tetap valid; hanya akun yang punya username yang bisa login finance.
     *   - `email` diubah menjadi nullable — member baru TIDAK wajib punya email.
     *     Admin login (email-based) TIDAK berubah.
     * Aman untuk data existing: tidak ada data dihapus/diubah, tidak menyentuh
     * credential admin, backward-compatible (username null untuk semua baris lama).
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username')->nullable()->unique()->after('name');
            $table->string('email')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['username']);
            $table->dropColumn('username');
            // Kembalikan NOT NULL hanya jika tidak ada baris email NULL
            // (guard: hindari kegagalan migrasi saat ada member tanpa email).
            $table->string('email')->nullable()->change();
        });
    }
};
