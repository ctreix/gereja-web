<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Hapus kolom jenis_ibadah jika masih ada.
     * (Kolom ini sudah tidak ada di migration awal, tapi mungkin ada
     *  di database production yang sudah dimigrasi dari versi sebelumnya.)
     */
    public function up(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            if (Schema::hasColumn('jadwal_ibadah', 'jenis_ibadah')) {
                $table->dropColumn('jenis_ibadah');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            if (!Schema::hasColumn('jadwal_ibadah', 'jenis_ibadah')) {
                $table->enum('jenis_ibadah', ['raya', 'harian'])->default('raya')->after('nama_ibadah');
            }
        });
    }
};
