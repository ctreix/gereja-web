<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Revisi klien (2026-10-28): media sosial TikTok + saklar tampil/sembunyi per
 * platform, agar link bisa disimpan tetapi disembunyikan saat akun tidak aktif.
 * Semua saklar default TRUE → tampilan yang sudah ada tidak berubah.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->text('tiktok')->nullable()->after('youtube');
            $table->boolean('tampil_instagram')->default(true)->after('tiktok');
            $table->boolean('tampil_facebook')->default(true)->after('tampil_instagram');
            $table->boolean('tampil_youtube')->default(true)->after('tampil_facebook');
            $table->boolean('tampil_tiktok')->default(true)->after('tampil_youtube');
        });
    }

    public function down(): void
    {
        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->dropColumn(['tiktok', 'tampil_instagram', 'tampil_facebook', 'tampil_youtube', 'tampil_tiktok']);
        });
    }
};
