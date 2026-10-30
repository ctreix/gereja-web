<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Statistik pengunjung website publik (revisi klien 2026-10-29).
 *
 * Satu baris = satu pengunjung × satu halaman × satu hari (WIB).
 * - visitor : hash SHA-256 dari (tanggal + IP + user agent + APP_KEY) —
 *             IP asli TIDAK disimpan, dan hash berganti tiap hari sehingga
 *             pengunjung tidak bisa dilacak lintas hari (tanpa cookie).
 * - hits    : jumlah tayangan halaman tsb oleh pengunjung tsb pada hari itu.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kunjungan', function (Blueprint $table) {
            $table->id();
            $table->date('tanggal');
            $table->string('path', 191);
            $table->char('visitor', 64);
            $table->unsignedInteger('hits')->default(1);

            $table->unique(['tanggal', 'path', 'visitor']);
            $table->index(['tanggal', 'visitor']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kunjungan');
    }
};
