<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('absensis', function (Blueprint $table) {
        $table->id();
        // Menghubungkan ke tabel users (jemaat yang hadir)
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
        
        // Menghubungkan ke tabel jadwal_ibadah yang kita buat kemarin
        $table->foreignId('jadwal_ibadah_id')->constrained('jadwal_ibadah')->onDelete('cascade');
        
        // Mencatat waktu persis jemaat melakukan absensi
        $table->timestamp('waktu_hadir')->useCurrent();
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('absensis');
    }
};
