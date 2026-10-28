<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lampiran PDF laporan keuangan resmi dari bendahara (revisi klien 2026-10-22).
 *
 * - lampiran       : path file di disk PRIVAT (storage/app/private) — tidak
 *                    pernah dikirim ke klien; file hanya bisa diunduh lewat
 *                    endpoint ber-auth (finance token / admin).
 * - lampiran_nama  : nama file asli, untuk ditampilkan & nama unduhan.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            $table->string('lampiran')->nullable()->after('deskripsi');
            $table->string('lampiran_nama')->nullable()->after('lampiran');
        });
    }

    public function down(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            $table->dropColumn(['lampiran', 'lampiran_nama']);
        });
    }
};
