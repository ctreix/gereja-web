<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Jadwal Komisi — kegiatan rutin tiap komisi (latihan, ibadah komisi, dll).
     *
     * Mengikuti pola tabel `jadwal_ibadah`:
     *   - satu komisi bisa punya BANYAK jadwal (komisi_id FK + nama_kegiatan)
     *   - kombinasi (komisi_id, hari, jam_mulai) unik — satu komisi tidak boleh
     *     punya dua kegiatan pada hari+jam yang sama.
     */
    public function up(): void
    {
        Schema::create('jadwal_komisi', function (Blueprint $table) {
            $table->id();
            $table->foreignId('komisi_id')->constrained('komisis')->cascadeOnDelete();
            $table->string('nama_kegiatan'); // Misal: Ibadah Komisi Pemuda, Latihan Musik
            $table->string('hari');          // Misal: Minggu, Sabtu
            $table->time('jam_mulai');      // Jam mulai kegiatan
            $table->string('lokasi')->default('Main Hall Gereja');
            $table->string('status')->default('publish');
            $table->timestamps();

            $table->unique(['komisi_id', 'hari', 'jam_mulai']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jadwal_komisi');
    }
};
