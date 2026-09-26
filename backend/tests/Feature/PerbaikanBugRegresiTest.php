<?php

namespace Tests\Feature;

use App\Models\GaleriAlbum;
use App\Models\GaleriFoto;
use App\Models\LaporanKeuangan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Regresi perbaikan bug 2026-09-26:
 *   - "Jadikan cover" galeri → 500 (import GaleriFoto hilang)
 *   - Edit laporan keuangan: rincian baru ikut terhapus & id rincian laporan lain bisa diubah
 *   - Grafik dashboard mencampur bulan dari tahun berbeda
 *   - Reset password akun admin lewat endpoint member
 *   - Foto galeri tanpa file gambar
 */
class PerbaikanBugRegresiTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-regresi',
            'password' => Hash::make('AdminUji123!'),
            'role'     => 'admin',
        ]);
    }

    private function laporan(User $admin, int $bulan, int $tahun, array $rincian): LaporanKeuangan
    {
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', [
            'judul'   => "Laporan {$bulan}/{$tahun}",
            'periode' => "{$bulan}/{$tahun}",
            'bulan'   => $bulan,
            'tahun'   => $tahun,
            'status'  => 'publish',
            'rincian' => $rincian,
        ])->assertCreated();

        return LaporanKeuangan::where('bulan', $bulan)->where('tahun', $tahun)->firstOrFail();
    }

    public function test_jadikan_cover_dari_foto_album_berhasil(): void
    {
        $admin = $this->admin();
        $album = GaleriAlbum::create(['judul' => 'Album', 'status' => 'publish']);
        $foto  = GaleriFoto::create([
            'album_id' => $album->id, 'filename' => 'a.jpg', 'urutan' => 0,
            'image_path' => 'galeri/a.jpg', 'data_url' => 'galeri/a.jpg',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/galeri/{$album->id}", ['cover_from_foto_id' => $foto->id])
            ->assertOk();

        $this->assertSame('galeri/a.jpg', $album->fresh()->getRawOriginal('cover_image'));
    }

    public function test_edit_laporan_menambah_rincian_baru_tersimpan(): void
    {
        $admin   = $this->admin();
        $laporan = $this->laporan($admin, 1, 2026, [
            ['jenis' => 'pemasukan', 'kategori' => 'persembahan', 'jumlah' => 100],
        ]);
        $lama = $laporan->rincian()->first();

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/laporan-keuangan/{$laporan->id}", [
            'judul' => 'Laporan', 'periode' => '1/2026', 'bulan' => 1, 'tahun' => 2026, 'status' => 'publish',
            'rincian' => [
                ['id' => $lama->id, 'jenis' => 'pemasukan', 'kategori' => 'persembahan', 'jumlah' => 100],
                ['jenis' => 'pengeluaran', 'kategori' => 'listrik', 'jumlah' => 40],
            ],
        ])->assertOk();

        $laporan->refresh();
        $this->assertSame(2, $laporan->rincian()->count());
        $this->assertEquals(60, (float) $laporan->saldo);
    }

    public function test_edit_laporan_menolak_id_rincian_milik_laporan_lain(): void
    {
        $admin = $this->admin();
        $a = $this->laporan($admin, 1, 2026, [['jenis' => 'pemasukan', 'kategori' => 'donasi', 'jumlah' => 100]]);
        $b = $this->laporan($admin, 2, 2026, [['jenis' => 'pemasukan', 'kategori' => 'donasi', 'jumlah' => 500]]);
        $rincianA = $a->rincian()->first();

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/laporan-keuangan/{$b->id}", [
            'judul' => 'B', 'periode' => '2/2026', 'bulan' => 2, 'tahun' => 2026, 'status' => 'publish',
            'rincian' => [['id' => $rincianA->id, 'jenis' => 'pengeluaran', 'kategori' => 'x', 'jumlah' => 999]],
        ])->assertStatus(422)->assertJsonValidationErrors('rincian.0.id');

        // Laporan A & B tidak berubah
        $this->assertEquals(100, (float) $rincianA->fresh()->jumlah);
        $this->assertSame(1, $b->rincian()->count());
        $this->assertEquals(500, (float) $b->fresh()->total_pemasukan);
    }

    public function test_grafik_dashboard_12_bulan_terakhir_dengan_tahun(): void
    {
        $admin = $this->admin();
        $ini   = now()->startOfMonth();
        $lalu  = $ini->copy()->subMonths(12); // bulan yang sama tahun lalu — di luar rentang

        $this->laporan($admin, $ini->month, $ini->year, [['jenis' => 'pemasukan', 'kategori' => 'donasi', 'jumlah' => 10]]);
        $this->laporan($admin, $lalu->month, $lalu->year, [['jenis' => 'pemasukan', 'kategori' => 'donasi', 'jumlah' => 20]]);

        $chart = $this->actingAs($admin, 'sanctum')->getJson('/api/admin/dashboard')
            ->assertOk()->json('chart_bulanan');

        $this->assertCount(1, $chart);
        $this->assertSame($ini->year, (int) $chart[0]['tahun']);
        $this->assertSame($ini->month, (int) $chart[0]['bulan']);
    }

    public function test_reset_password_akun_admin_ditolak(): void
    {
        $admin = $this->admin();
        $adminLain = User::create([
            'name' => 'Admin 2', 'username' => 'admin2', 'password' => Hash::make('AdminDua123!'), 'role' => 'admin',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/users/{$adminLain->id}/password", ['password' => 'PasswordBaru1'])
            ->assertForbidden();

        $this->assertTrue(Hash::check('AdminDua123!', $adminLain->fresh()->password));
    }

    public function test_foto_galeri_tanpa_gambar_ditolak(): void
    {
        $album = GaleriAlbum::create(['judul' => 'Album', 'status' => 'draft']);

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/galeri-foto', ['album_id' => $album->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors('image');

        $this->assertSame(0, GaleriFoto::count());
    }
}
