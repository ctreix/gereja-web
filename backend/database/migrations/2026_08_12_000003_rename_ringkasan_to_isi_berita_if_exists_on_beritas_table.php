<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Pengaman deployment: rename kolom `ringkasan` → `isi_berita` di beritas.
 *
 * Latar belakang:
 * - Fresh install: `create_beritas_table` sudah membuat kolom `isi_berita`,
 *   jadi migration ini no-op (tidak melakukan apa-apa).
 * - Database lama (sudah ter-deploy): kolom masih bernama `ringkasan`.
 *   Migration rename asli (2026_08_12_000002) sengaja dihapus agar fresh
 *   install konsisten — migration ini menggantikannya secara conditional
 *   sehingga `php artisan migrate --force` di production aman tanpa SQL manual.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('beritas') && Schema::hasColumn('beritas', 'ringkasan')) {
            Schema::table('beritas', function (Blueprint $table) {
                $table->renameColumn('ringkasan', 'isi_berita');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('beritas') && Schema::hasColumn('beritas', 'isi_berita')) {
            Schema::table('beritas', function (Blueprint $table) {
                $table->renameColumn('isi_berita', 'ringkasan');
            });
        }
    }
};
