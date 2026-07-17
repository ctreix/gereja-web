<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jadwal_ibadah', function (Blueprint $table) {
            $table->id();
            $table->string('nama_ibadah'); // Misal: Ibadah Raya 1, Ibadah Pemuda
            $table->string('hari');        // Misal: Minggu, Sabtu
            $table->time('jam_mulai');    // Jam mulai ibadah
            $table->string('pendeta');     // Nama pendeta yang melayani
            $table->string('lokasi')->default('Main Hall Gereja');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jadwal_ibadah');
    }
};
