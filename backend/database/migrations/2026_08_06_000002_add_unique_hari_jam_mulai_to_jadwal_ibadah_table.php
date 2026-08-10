<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Unique index (hari, jam_mulai) — pengaman terakhir di level database:
     * tidak boleh ada dua jadwal ibadah pada hari dan jam yang sama,
     * meskipun request dikirim langsung ke API.
     */
    public function up(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            $table->unique(['hari', 'jam_mulai']);
        });
    }

    public function down(): void
    {
        Schema::table('jadwal_ibadah', function (Blueprint $table) {
            $table->dropUnique(['hari', 'jam_mulai']);
        });
    }
};
