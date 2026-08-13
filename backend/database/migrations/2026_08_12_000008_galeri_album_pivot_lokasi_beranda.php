<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Normalisasi penempatan album galeri menjadi checkbox:
 *
 * 1. `tampil_beranda` kini satu-satunya penentu tampil di Beranda DAN
 *    Halaman Galeri (kolom `tampil_galeri` dihapus, datanya digabung).
 * 2. Kaitan Komisi/Bidang berubah dari SATU kolom nullable menjadi
 *    many-to-many (pivot `galeri_album_komisi` & `galeri_album_bidang`),
 *    sehingga satu album bisa tampil di beberapa komisi/bidang sekaligus.
 *
 * Conditional — aman untuk fresh install maupun production.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('galeri_albums')) {
            return;
        }

        // ── 1. Pivot: album ↔ komisi ─────────────────────────────────────
        if (!Schema::hasTable('galeri_album_komisi')) {
            Schema::create('galeri_album_komisi', function (Blueprint $table) {
                $table->id();
                $table->foreignId('galeri_album_id')->constrained('galeri_albums')->cascadeOnDelete();
                $table->foreignId('komisi_id')->constrained('komisis')->cascadeOnDelete();
                $table->unique(['galeri_album_id', 'komisi_id']);
            });
        }

        // ── 2. Pivot: album ↔ bidang ─────────────────────────────────────
        if (!Schema::hasTable('galeri_album_bidang')) {
            Schema::create('galeri_album_bidang', function (Blueprint $table) {
                $table->id();
                $table->foreignId('galeri_album_id')->constrained('galeri_albums')->cascadeOnDelete();
                $table->foreignId('bidang_id')->constrained('bidangs')->cascadeOnDelete();
                $table->unique(['galeri_album_id', 'bidang_id']);
            });
        }

        // ── 3. Migrasi data lama: komisi_id / bidang_id → pivot ──────────
        if (Schema::hasColumn('galeri_albums', 'komisi_id')) {
            foreach (DB::table('galeri_albums')->whereNotNull('komisi_id')->get(['id', 'komisi_id']) as $row) {
                DB::table('galeri_album_komisi')->insertOrIgnore([
                    'galeri_album_id' => $row->id,
                    'komisi_id'       => $row->komisi_id,
                ]);
            }
        }
        if (Schema::hasColumn('galeri_albums', 'bidang_id')) {
            foreach (DB::table('galeri_albums')->whereNotNull('bidang_id')->get(['id', 'bidang_id']) as $row) {
                DB::table('galeri_album_bidang')->insertOrIgnore([
                    'galeri_album_id' => $row->id,
                    'bidang_id'       => $row->bidang_id,
                ]);
            }
        }

        // ── 4. Gabung lokasi tampil: album yang tampil_galeri juga tampil_beranda ──
        if (Schema::hasColumn('galeri_albums', 'tampil_galeri')) {
            DB::table('galeri_albums')
                ->where('tampil_galeri', true)
                ->update(['tampil_beranda' => true]);
        }

        // ── 5. Hapus kolom lama ──────────────────────────────────────────
        Schema::table('galeri_albums', function (Blueprint $table) {
            if (Schema::hasColumn('galeri_albums', 'komisi_id')) {
                $table->dropConstrainedForeignId('komisi_id');
            }
            if (Schema::hasColumn('galeri_albums', 'bidang_id')) {
                $table->dropConstrainedForeignId('bidang_id');
            }
            if (Schema::hasColumn('galeri_albums', 'tampil_galeri')) {
                $table->dropColumn('tampil_galeri');
            }
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('galeri_albums')) {
            return;
        }

        Schema::table('galeri_albums', function (Blueprint $table) {
            if (!Schema::hasColumn('galeri_albums', 'komisi_id')) {
                $table->foreignId('komisi_id')->nullable()->after('user_id')->constrained('komisis')->nullOnDelete();
            }
            if (!Schema::hasColumn('galeri_albums', 'bidang_id')) {
                $table->foreignId('bidang_id')->nullable()->after('komisi_id')->constrained('bidangs')->nullOnDelete();
            }
            if (!Schema::hasColumn('galeri_albums', 'tampil_galeri')) {
                $table->boolean('tampil_galeri')->default(true)->after('tampil_beranda');
            }
        });

        // Kembalikan pivot (ambil komisi/bidang pertama per album)
        foreach (DB::table('galeri_album_komisi')->orderBy('id')->get() as $row) {
            DB::table('galeri_albums')->where('id', $row->galeri_album_id)->whereNull('komisi_id')
                ->update(['komisi_id' => $row->komisi_id]);
        }
        foreach (DB::table('galeri_album_bidang')->orderBy('id')->get() as $row) {
            DB::table('galeri_albums')->where('id', $row->galeri_album_id)->whereNull('bidang_id')
                ->update(['bidang_id' => $row->bidang_id]);
        }

        Schema::dropIfExists('galeri_album_bidang');
        Schema::dropIfExists('galeri_album_komisi');
    }
};
