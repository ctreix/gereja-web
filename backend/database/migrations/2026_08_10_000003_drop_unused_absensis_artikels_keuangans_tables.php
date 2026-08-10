<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus tabel sisa development/modul yang sudah tidak dipakai.
     *
     * Tabel yang di-drop (hanya bila masih ada):
     *   absensis  — modul absensi (tidak dipakai)
     *   artikels  — sisa development (diganti beritas)
     *   keuangans — sisa development (diganti laporan_keuangans + rincian_keuangans)
     *
     * Catatan history:
     *   - Migration pembuat ketiganya (2026_07_16_084120, 2026_07_17_061304,
     *     2026_07_22_071214) masih ada di repo sebagai dokumentasi.
     *   - Drop pertama dilakukan di 2026_07_30_075234_cleanup_unused_tables
     *     bersama password_reset_tokens.
     *   - Migration ini adalah pembersih eksplisit kedua yang idempotent:
     *     aman dijalankan pada database yang tabelnya sudah tidak ada
     *     maupun yang masih menyisakan tabel-tabel tersebut.
     */
    public function up(): void
    {
        foreach (['absensis', 'artikels', 'keuangans'] as $table) {
            Schema::dropIfExists($table);
        }
    }

    /**
     * Reverse: tidak bisa mengembalikan tabel yang sudah dihapus
     * karena struktur aslinya tidak disimpan di migration ini.
     * Jika diperlukan, restore dari backup database.
     */
    public function down(): void
    {
        // Tidak bisa rollback — migration ini bersifat destruktif dan irreversible.
    }
};
