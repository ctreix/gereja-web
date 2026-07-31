<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus tabel `renungans` (sisa modul yang sudah dihapus).
     *
     * Latar belakang:
     *   - Migration pembuat `renungans` (2026_07_28_000001 dan 2026_07_28_103229)
     *     sudah dihapus dari repo bersama model & controller Renungan.
     *   - Tabel masih tertinggal di database yang sudah pernah migrate.
     *   - Tidak ada route, model, controller, atau frontend yang menggunakannya lagi.
     */
    public function up(): void
    {
        Schema::dropIfExists('renungans');
    }

    /**
     * Reverse: tidak bisa mengembalikan tabel yang sudah dihapus
     * karena migration pembuatnya sudah dihapus dari repo.
     * Jika diperlukan, restore dari backup database.
     */
    public function down(): void
    {
        // Tidak bisa rollback — migration ini bersifat destruktif dan irreversible.
    }
};
