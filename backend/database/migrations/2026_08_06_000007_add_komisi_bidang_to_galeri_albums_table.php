<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Dokumentasi kegiatan — album galeri kini BISA dikaitkan ke Komisi atau Bidang.
     *
     * Sebelumnya galeri_albums tidak punya relasi ke entitas mana pun, sehingga
     * foto kegiatan tidak bisa ditampilkan di halaman Detail Komisi/Bidang.
     * Kolom ini nullable + nullOnDelete: menghapus komisi/bidang TIDAK menghapus
     * album (dokumentasi tetap tersimpan, hanya lepas kaitannya).
     * Aturan "satu album milik satu target (komisi ATAU bidang)" dijaga di
     * lapisan validasi controller (prohibits) — bukan constraint DB.
     */
    public function up(): void
    {
        Schema::table('galeri_albums', function (Blueprint $table) {
            $table->foreignId('komisi_id')->nullable()->after('user_id')->constrained('komisis')->nullOnDelete();
            $table->foreignId('bidang_id')->nullable()->after('komisi_id')->constrained('bidangs')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('galeri_albums', function (Blueprint $table) {
            $table->dropConstrainedForeignId('komisi_id');
            $table->dropConstrainedForeignId('bidang_id');
        });
    }
};
