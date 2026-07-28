<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            if (!Schema::hasColumn('jadwal_ibadah', 'status')) {
                $table->enum('status', ['draft', 'publish'])->default('publish')->after('lokasi');
            }
        });
    }

    public function down(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            if (Schema::hasColumn('jadwal_ibadah', 'status')) {
                $table->dropColumn('status');
            }
        });
    }
};
