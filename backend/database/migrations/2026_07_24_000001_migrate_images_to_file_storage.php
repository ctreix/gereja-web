<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Ubah ke string(500) — cukup untuk path file, tidak perlu text/longText
        Schema::table('artikels', function (Blueprint $table) {
            $table->string('thumbnail', 500)->nullable()->change();
        });

        Schema::table('galeri_albums', function (Blueprint $table) {
            $table->string('cover_image', 500)->nullable()->change();
        });

        Schema::table('galeri_fotos', function (Blueprint $table) {
            // data_url dulunya longText untuk base64 → sekarang string(500) untuk path
            $table->string('data_url', 500)->nullable()->change();
            // image_path: path relatif file (contoh: gallery/foto-xxx.jpg)
            $table->string('image_path', 500)->nullable()->after('data_url');
        });
    }

    public function down(): void
    {
        Schema::table('galeri_fotos', function (Blueprint $table) {
            $table->dropColumn('image_path');
            $table->longText('data_url')->nullable()->change();
        });

        Schema::table('galeri_albums', function (Blueprint $table) {
            $table->longText('cover_image')->nullable()->change();
        });

        Schema::table('artikels', function (Blueprint $table) {
            $table->longText('thumbnail')->nullable()->change();
        });
    }
};
