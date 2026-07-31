<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            if (!Schema::hasColumn('laporan_keuangans', 'bulan')) {
                $table->unsignedTinyInteger('bulan')->nullable()->after('periode');
            }
            if (!Schema::hasColumn('laporan_keuangans', 'tahun')) {
                $table->year('tahun')->nullable()->after('bulan');
            }
            if (!Schema::hasColumn('laporan_keuangans', 'saldo_awal')) {
                $table->decimal('saldo_awal', 15, 2)->default(0)->after('saldo');
            }
        });
    }

    public function down(): void
    {
        Schema::table('laporan_keuangans', function (Blueprint $table) {
            $table->dropColumn(['bulan', 'tahun', 'saldo_awal']);
        });
    }
};
