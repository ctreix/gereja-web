<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Event Gereja (revisi klien 2026-10-28): konten bebas di beranda (antara
 * Jadwal & Komisi) — nama event, deskripsi, gambar cover, dengan halaman detail.
 *
 * tampil_sampai: tanggal (opsional, TIDAK ditampilkan ke jemaat) — setelah
 * tanggal ini event otomatis tidak tampil lagi di website publik.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_gereja', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->text('deskripsi')->nullable();
            $table->string('cover')->nullable();
            $table->enum('status', ['draft', 'publish'])->default('publish');
            $table->date('tampil_sampai')->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_gereja');
    }
};
