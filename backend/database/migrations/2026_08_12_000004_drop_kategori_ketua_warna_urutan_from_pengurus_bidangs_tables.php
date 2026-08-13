<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus field yang tidak dipakai lagi:
     * - pengurus.kategori      (kategori gembala_sidang/majelis/komisi — dihapus)
     * - bidangs.ketua          (ketua bidang — dihapus)
     * - bidangs.warna          (warna bidang — dihapus)
     * - bidangs.urutan         (urutan bidang — dihapus; pengurutan kini alfabetis)
     *
     * Conditional (hasColumn) agar aman untuk database lama (kolom masih ada)
     * DAN fresh install (create migrations sudah diedit — kolom tidak pernah ada).
     *
     * Sekaligus merapikan urutan pengurus menjadi 1..N (mulai dari 1, tanpa
     * duplikat) untuk database yang sudah terlanjur punya data lama.
     */
    public function up(): void
    {
        if (Schema::hasTable('pengurus') && Schema::hasColumn('pengurus', 'kategori')) {
            Schema::table('pengurus', function (Blueprint $table) {
                $table->dropColumn('kategori');
            });
        }

        if (Schema::hasTable('bidangs')) {
            Schema::table('bidangs', function (Blueprint $table) {
                if (Schema::hasColumn('bidangs', 'ketua')) {
                    $table->dropColumn('ketua');
                }
                if (Schema::hasColumn('bidangs', 'warna')) {
                    $table->dropColumn('warna');
                }
                if (Schema::hasColumn('bidangs', 'urutan')) {
                    $table->dropColumn('urutan');
                }
            });
        }

        // Renumber urutan pengurus → 1..N (urutkan sesuai urutan saat ini, lalu id)
        if (Schema::hasTable('pengurus') && Schema::hasColumn('pengurus', 'urutan')) {
            $rows = DB::table('pengurus')->orderBy('urutan')->orderBy('id')->get(['id']);
            foreach ($rows->values() as $i => $row) {
                DB::table('pengurus')->where('id', $row->id)->update(['urutan' => $i + 1]);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengurus') && !Schema::hasColumn('pengurus', 'kategori')) {
            Schema::table('pengurus', function (Blueprint $table) {
                $table->enum('kategori', ['gembala_sidang', 'majelis', 'komisi'])->default('majelis')->after('jabatan');
            });
        }

        if (Schema::hasTable('bidangs')) {
            Schema::table('bidangs', function (Blueprint $table) {
                if (!Schema::hasColumn('bidangs', 'ketua')) {
                    $table->string('ketua')->nullable()->after('foto');
                }
                if (!Schema::hasColumn('bidangs', 'warna')) {
                    $table->string('warna')->nullable()->after('icon');
                }
                if (!Schema::hasColumn('bidangs', 'urutan')) {
                    $table->unsignedTinyInteger('urutan')->default(0)->after('warna');
                }
            });
        }
    }
};
