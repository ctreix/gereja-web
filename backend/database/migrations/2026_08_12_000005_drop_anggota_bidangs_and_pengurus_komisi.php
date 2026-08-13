<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus fitur "anggota" yang tidak dipakai:
     * - tabel `anggota_bidangs` (anggota bidang — dihapus)
     * - kolom `pengurus.komisi_id` (kaitan pengurus → komisi — dihapus)
     *
     * Conditional (hasTable/hasColumn) agar aman untuk database lama (entitas
     * masih ada) DAN fresh install (create migrations sudah diedit — tidak ada).
     */
    public function up(): void
    {
        if (Schema::hasTable('anggota_bidangs')) {
            Schema::dropIfExists('anggota_bidangs');
        }

        if (Schema::hasTable('pengurus') && Schema::hasColumn('pengurus', 'komisi_id')) {
            Schema::table('pengurus', function (Blueprint $table) {
                $table->dropConstrainedForeignId('komisi_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengurus') && !Schema::hasColumn('pengurus', 'komisi_id')) {
            Schema::table('pengurus', function (Blueprint $table) {
                $table->foreignId('komisi_id')->nullable()->after('jabatan')->constrained('komisis')->nullOnDelete();
            });
        }

        if (!Schema::hasTable('anggota_bidangs')) {
            Schema::create('anggota_bidangs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('bidang_id')->constrained('bidangs')->cascadeOnDelete();
                $table->string('nama');
                $table->string('foto')->nullable();
                $table->string('jabatan')->nullable();
                $table->unsignedTinyInteger('urutan')->default(0);
                $table->timestamps();
            });
        }
    }
};
