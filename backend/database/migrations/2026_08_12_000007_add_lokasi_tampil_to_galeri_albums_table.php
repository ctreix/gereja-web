<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lokasi tampil album galeri — admin memilih via checkbox di mana album
 * ditampilkan: Beranda (landing) dan/atau Halaman Galeri (/galeri).
 *
 * Kolom default true agar album lama tetap tampil seperti sebelumnya.
 * Conditional: aman untuk fresh install maupun production yang sudah jalan.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('galeri_albums')) {
            return;
        }

        Schema::table('galeri_albums', function (Blueprint $table) {
            if (!Schema::hasColumn('galeri_albums', 'tampil_beranda')) {
                $table->boolean('tampil_beranda')->default(true)->after('status');
            }
            if (!Schema::hasColumn('galeri_albums', 'tampil_galeri')) {
                $table->boolean('tampil_galeri')->default(true)->after('tampil_beranda');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('galeri_albums')) {
            return;
        }

        Schema::table('galeri_albums', function (Blueprint $table) {
            if (Schema::hasColumn('galeri_albums', 'tampil_beranda')) {
                $table->dropColumn('tampil_beranda');
            }
            if (Schema::hasColumn('galeri_albums', 'tampil_galeri')) {
                $table->dropColumn('tampil_galeri');
            }
        });
    }
};
