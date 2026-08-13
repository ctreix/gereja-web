<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Komisi hanya memakai SATU kolom teks: `deskripsi` (seperti Bidang).
     * Kolom `profil` digabung ke `deskripsi` (data lama tetap dipertahankan),
     * lalu kolom `profil` di-drop. Conditional agar aman untuk fresh install
     * (create migration sudah diedit — kolom tidak pernah ada).
     */
    public function up(): void
    {
        if (!Schema::hasTable('komisis') || !Schema::hasColumn('komisis', 'profil')) {
            return;
        }

        // Gabung isi profil ke deskripsi (profil yang lebih panjang tidak hilang)
        DB::table('komisis')
            ->whereNotNull('profil')
            ->where('profil', '!=', '')
            ->orderBy('id')
            ->get(['id', 'deskripsi', 'profil'])
            ->each(function ($row) {
                $deskripsi = trim((string) $row->deskripsi);
                $profil = trim((string) $row->profil);

                if ($deskripsi !== '' && $profil !== '') {
                    $merged = $deskripsi . "\n\n" . $profil;
                } elseif ($profil !== '') {
                    $merged = $profil;
                } else {
                    $merged = $deskripsi;
                }

                DB::table('komisis')->where('id', $row->id)->update(['deskripsi' => $merged]);
            });

        Schema::table('komisis', function (Blueprint $table) {
            $table->dropColumn('profil');
        });
    }

    public function down(): void
    {
        if (Schema::hasTable('komisis') && !Schema::hasColumn('komisis', 'profil')) {
            Schema::table('komisis', function (Blueprint $table) {
                $table->text('profil')->nullable()->after('deskripsi');
            });
        }
    }
};
