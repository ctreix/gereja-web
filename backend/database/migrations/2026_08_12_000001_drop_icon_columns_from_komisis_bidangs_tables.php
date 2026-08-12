<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Hapus kolom `icon` dari komisis & bidangs.
 *
 * Field ikon sebelumnya berisi emoji (input admin + tampilan publik).
 * Keputusan 2026-08-12: emoji dihapus total dari proyek — field ikon
 * dihapus agar tidak ada lagi penyimpanan emoji di database.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('komisis', function (Blueprint $table) {
            $table->dropColumn('icon');
        });

        Schema::table('bidangs', function (Blueprint $table) {
            $table->dropColumn('icon');
        });
    }

    public function down(): void
    {
        Schema::table('komisis', function (Blueprint $table) {
            $table->string('icon')->nullable();
        });

        Schema::table('bidangs', function (Blueprint $table) {
            $table->string('icon')->nullable();
        });
    }
};
