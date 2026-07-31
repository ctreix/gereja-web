<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Refactor: "Pengaturan Website" → "Informasi Gereja".
     *
     * 1. Rename tabel `pengaturan_websites` → `informasi_gereja`
     * 2. Hapus 11 kolom yang tidak lagi dikelola CMS:
     *    - Branding (dipindah ke source code): nama_gereja, logo, hero_image,
     *      tentang_gereja, deskripsi_singkat
     *    - Data mati (tidak dipakai di mana pun): tahun_berdiri, jumlah_jemaat,
     *      jumlah_komisi, jam_ibadah_sesi1, jam_ibadah_sesi2, lokasi_ibadah
     */
    public function up(): void
    {
        Schema::rename('pengaturan_websites', 'informasi_gereja');

        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->dropColumn([
                'nama_gereja',
                'logo',
                'hero_image',
                'tentang_gereja',
                'deskripsi_singkat',
                'tahun_berdiri',
                'jumlah_jemaat',
                'jumlah_komisi',
                'jam_ibadah_sesi1',
                'jam_ibadah_sesi2',
                'lokasi_ibadah',
            ]);
        });
    }

    public function down(): void
    {
        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->string('nama_gereja')->default('DSCM Batu');
            $table->string('logo')->nullable();
            $table->string('hero_image')->nullable();
            $table->text('tentang_gereja')->nullable();
            $table->text('deskripsi_singkat')->nullable();
            $table->string('tahun_berdiri')->nullable();
            $table->string('jumlah_jemaat')->nullable();
            $table->string('jumlah_komisi')->nullable();
            $table->string('jam_ibadah_sesi1')->nullable();
            $table->string('jam_ibadah_sesi2')->nullable();
            $table->string('lokasi_ibadah')->nullable();
        });

        Schema::rename('informasi_gereja', 'pengaturan_websites');
    }
};
