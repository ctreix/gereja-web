<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Unique index (bulan, tahun) — pengaman terakhir di level database:
     * satu laporan per periode, meskipun request dikirim langsung ke API
     * (mengalahkan race condition dan request yang melewati validasi frontend).
     *
     * Kolom nullable: di MySQL, multiple NULL tetap diperbolehkan oleh unique
     * index, jadi laporan legacy tanpa periode lengkap tidak akan terganggu.
     */
    public function up(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            $table->unique(['bulan', 'tahun']);
        });
    }

    public function down(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            $table->dropUnique(['bulan', 'tahun']);
        });
    }
};
