<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * migrations:prune-stale — hapus record migration yang file-nya sudah tidak ada.
 *
 * Cakupan: hanya record stale yang dihapus, record valid tetap utuh,
 * tidak ada aksi jika tidak ada record stale, dan flag --force melewati konfirmasi.
 */
class PruneStaleMigrationsCommandTest extends TestCase
{
    use RefreshDatabase;

    public function test_hapus_record_stale_secara_otomatis_dengan_force(): void
    {
        // Simulasikan record migration pembuat renungans yang filenya sudah dihapus
        DB::table('migrations')->insert([
            'migration' => '2026_07_28_000001_create_renungans_table',
            'batch'     => 1,
        ]);

        $this->artisan('migrations:prune-stale', ['--force' => true])
            ->expectsOutputToContain('2026_07_28_000001_create_renungans_table')
            ->expectsOutputToContain('berhasil dihapus')
            ->assertSuccessful();

        $this->assertDatabaseMissing('migrations', [
            'migration' => '2026_07_28_000001_create_renungans_table',
        ]);
    }

    public function test_record_migration_valid_tidak_terhapus(): void
    {
        // Insert record yang sebenarnya ada filenya (milik migration yang baru dibuat)
        $existing = DB::table('migrations')->max('id');

        DB::table('migrations')->insert([
            'migration' => '2026_08_01_000002_drop_renungans_table',
            'batch'     => 1,
        ]);

        $before = DB::table('migrations')->count();

        $this->artisan('migrations:prune-stale', ['--force' => true])
            ->assertSuccessful();

        // Record valid (file ada) tetap ada
        $this->assertDatabaseHas('migrations', [
            'migration' => '2026_08_01_000002_drop_renungans_table',
        ]);
        $this->assertSame($before, DB::table('migrations')->count());
    }

    public function test_tidak_ada_record_stale_tidak_mengubah_apapun(): void
    {
        $before = DB::table('migrations')->count();

        $this->artisan('migrations:prune-stale', ['--force' => true])
            ->expectsOutputToContain('Tidak ada record migration stale')
            ->assertSuccessful();

        $this->assertSame($before, DB::table('migrations')->count());
    }

    public function test_membatalkan_tanpa_konfirmasi_tidak_menghapus(): void
    {
        DB::table('migrations')->insert([
            'migration' => '2026_07_28_000001_create_renungans_table',
            'batch'     => 1,
        ]);

        // Jawab konfirmasi = "no"
        $this->artisan('migrations:prune-stale')
            ->expectsConfirmation('Hapus record migration stale tersebut?', 'no')
            ->expectsOutputToContain('Dibatalkan')
            ->assertSuccessful();

        $this->assertDatabaseHas('migrations', [
            'migration' => '2026_07_28_000001_create_renungans_table',
        ]);
    }
}