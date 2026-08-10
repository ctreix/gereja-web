<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Refinement "Tentang Kami" — biodata lengkap pengurus.
     *
     * Kolom `nama` legacy dipertahankan (kompatibilitas API lama); kolom baru
     * `nama_lengkap` dan `nama_panggilan` memisahkan nama sesuai requirement klien.
     * Data lama di-backfill: nama_lengkap = nama (nama_panggilan dibiarkan kosong —
     * frontend menampilkan fallback nama panggilan = nama lengkap).
     */
    public function up(): void
    {
        Schema::table('pengurus', function (Blueprint $table) {
            $table->string('nama_panggilan', 100)->nullable()->after('nama');
            $table->string('nama_lengkap', 255)->nullable()->after('nama_panggilan');
            $table->string('tempat_lahir', 100)->nullable()->after('nama_lengkap');
            $table->date('tanggal_lahir')->nullable()->after('tempat_lahir');
        });

        // Backfill data lama — pastikan nama_lengkap selalu terisi dari `nama`
        DB::table('pengurus')
            ->whereNull('nama_lengkap')
            ->update(['nama_lengkap' => DB::raw('nama')]);
    }

    public function down(): void
    {
        Schema::table('pengurus', function (Blueprint $table) {
            $table->dropColumn(['nama_panggilan', 'nama_lengkap', 'tempat_lahir', 'tanggal_lahir']);
        });
    }
};
