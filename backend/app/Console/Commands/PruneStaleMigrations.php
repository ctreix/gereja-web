<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class PruneStaleMigrations extends Command
{
    protected $signature = 'migrations:prune-stale
                            {--force : Jalankan tanpa konfirmasi}';

    protected $description = 'Hapus record migration yang file-nya sudah tidak ada di disk';

    /**
     * Eksekusi command.
     *
     * - Membaca semua file di database/migrations/
     * - Membandingkan dengan record di tabel migrations
     * - Menghapus record yang file-nya sudah tidak ada (stale)
     * - Aman: hanya record yang dihapus, tidak menyentuh tabel/data
     */
    public function handle(): int
    {
        $files = File::files(database_path('migrations'));

        // Nama migration dari file: hapus ekstensi .php
        $fileNames = collect($files)
            ->map(fn($f) => $f->getFilenameWithoutExtension())
            ->flip(); // flip agar lookup O(1)

        // Semua record di tabel migrations
        $records = DB::table('migrations')
            ->orderBy('id')
            ->get(['id', 'migration', 'batch']);

        $stale = $records->filter(fn($r) => !$fileNames->has($r->migration));

        if ($stale->isEmpty()) {
            $this->info('✅ Tidak ada record migration stale. Semua bersih.');
            return self::SUCCESS;
        }

        $this->warn(sprintf('Ditemukan %d record migration stale (file-nya sudah tidak ada):', $stale->count()));
        $this->newLine();

        $this->table(
            ['ID', 'Migration', 'Batch'],
            $stale->map(fn($r) => [$r->id, $r->migration, $r->batch])->toArray()
        );

        if (!$this->option('force') && !$this->confirm('Hapus record migration stale tersebut?')) {
            $this->info('Dibatalkan.');
            return self::SUCCESS;
        }

        $ids = $stale->pluck('id')->toArray();
        DB::table('migrations')->whereIn('id', $ids)->delete();

        $this->info(sprintf('✅ %d record migration stale berhasil dihapus.', count($ids)));
        return self::SUCCESS;
    }
}