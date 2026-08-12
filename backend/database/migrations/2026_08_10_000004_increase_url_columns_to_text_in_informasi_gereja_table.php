<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Perbaiki error 500 saat menyimpan URL Google Maps embed (format pb=...).
     *
     * Kolom `google_maps` sebelumnya `string` (= varchar 255) — URL embed
     * resmi Google Maps bisa mencapai 300–600 karakter (contoh pb=... di atas
     * 300 karakter), sehingga INSERT/UPDATE ditolak MySQL ("Data too long")
     * → Laravel mengembalikan 500 Server Error.
     *
     * Diubah menjadi `text` (65.535 karakter) untuk kolom URL & teks bebas:
     *   - google_maps : URL embed maps panjang
     *   - alamat      : validasi backend sudah max:500, tapi kolom cuma 255
     *                   (bug laten yang sama — alamat 300+ karakter juga 500)
     *   - instagram/facebook/youtube/whatsapp : URL sosial (aman kalau panjang)
     *
     * Aman & backward-compatible: text menampung semua nilai string yang ada;
     * tidak ada data yang hilang/diubah nilainya.
     */
    public function up(): void
    {
        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->text('google_maps')->nullable()->change();
            $table->text('alamat')->nullable()->change();
            $table->text('instagram')->nullable()->change();
            $table->text('facebook')->nullable()->change();
            $table->text('youtube')->nullable()->change();
            $table->text('whatsapp')->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('informasi_gereja', function (Blueprint $table) {
            $table->string('google_maps')->nullable()->change();
            $table->string('alamat')->nullable()->change();
            $table->string('instagram')->nullable()->change();
            $table->string('facebook')->nullable()->change();
            $table->string('youtube')->nullable()->change();
            $table->string('whatsapp')->nullable()->change();
        });
    }
};
