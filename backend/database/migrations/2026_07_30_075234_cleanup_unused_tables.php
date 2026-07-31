<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus tabel yang tidak lagi digunakan.
     *
     * Tabel yang dihapus:
     *   absensis             — modul absensi (tidak dipakai)
     *   artikels             — sisa development (diganti beritas)
     *   keuangans            — sisa development (diganti laporan_keuangans + rincian_keuangans)
     *   password_reset_tokens — default Laravel (tidak dipakai, API-only)
     */
    public function up(): void
    {
        Schema::dropIfExists('absensis');
        Schema::dropIfExists('artikels');
        Schema::dropIfExists('keuangans');
        Schema::dropIfExists('password_reset_tokens');
    }

    /**
     * Reverse: tidak bisa mengembalikan tabel yang sudah dihapus
     * karena strukturnya tidak disimpan di migration ini.
     * Jika diperlukan, restore dari backup database.
     */
    public function down(): void
    {
        // Tidak bisa rollback — data sudah dihapus.
        // Migration ini bersifat destruktif dan irreversible.
    }
};
