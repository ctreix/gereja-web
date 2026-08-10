<?php

namespace Tests\Feature;

use App\Models\Pengurus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Regression test — refinement "Tentang Kami": biodata pengurus.
 *
 * Kolom `nama` legacy dipertahankan; kolom baru nama_panggilan, nama_lengkap,
 * tempat_lahir, tanggal_lahir. Backend menerima keduanya (API lama tetap valid),
 * dan selalu memastikan `nama`/`nama_lengkap`/`nama_panggilan` terisi.
 */
class PengurusBioFieldsTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-bio',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    public function test_biodata_baru_tersimpan_dan_nama_legacy_sinkron(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'nama_panggilan' => 'Pdt. Andreas',
            'nama_lengkap'   => 'Pdt. Andreas Setiawan, M.Th.',
            'tempat_lahir'   => 'Batu',
            'tanggal_lahir'  => '1978-05-12',
            'jabatan'        => 'Gembala Sidang',
            'kategori'       => 'gembala_sidang',
            'status'         => 'publish',
        ], $headers)->assertCreated()->json('data');

        // Kolom legacy `nama` ikut terisi (kompatibilitas API lama)
        $this->assertSame('Pdt. Andreas Setiawan, M.Th.', $created['nama']);
        $this->assertSame('Pdt. Andreas Setiawan, M.Th.', $created['nama_lengkap']);
        $this->assertSame('Pdt. Andreas', $created['nama_panggilan']);
        $this->assertSame('Batu', $created['tempat_lahir']);
        $this->assertSame('1978-05-12', $created['tanggal_lahir']);

        // Verifikasi langsung ke DB
        $row = Pengurus::find($created['id']);
        $this->assertSame('Pdt. Andreas Setiawan, M.Th.', $row->nama);
        $this->assertSame('Pdt. Andreas', $row->nama_panggilan);
        $this->assertSame('1978-05-12', $row->tanggal_lahir->format('Y-m-d'));
    }

    public function test_api_lama_nama_saja_tetap_berfungsi(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // Payload lama (hanya `nama`) → backfill nama_lengkap & nama_panggilan otomatis
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'nama'     => 'Bpk. Budi Santoso',
            'jabatan'  => 'Ketua Majelis',
            'kategori' => 'majelis',
            'status'   => 'publish',
        ], $headers)->assertCreated()->json('data');

        $this->assertSame('Bpk. Budi Santoso', $created['nama']);
        $this->assertSame('Bpk. Budi Santoso', $created['nama_lengkap']);
        $this->assertSame('Bpk. Budi Santoso', $created['nama_panggilan']);
    }

    public function test_wajib_ada_nama_atau_nama_lengkap(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // Tanpa nama & tanpa nama_lengkap → 422
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'jabatan'  => 'Sekretaris',
            'kategori' => 'majelis',
            'status'   => 'publish',
        ], $headers)->assertStatus(422)->assertJsonValidationErrors('nama_lengkap');
    }

    public function test_edit_biodata_tersimpan(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'nama_panggilan' => 'Bpk. Budi',
            'nama_lengkap'   => 'Bpk. Budi Santoso',
            'tempat_lahir'   => 'Malang',
            'tanggal_lahir'  => '1980-01-01',
            'jabatan'        => 'Sekretaris',
            'kategori'       => 'majelis',
            'status'         => 'publish',
        ], $headers)->assertCreated()->json('data');
        $id = $created['id'];

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/pengurus/{$id}", [
            'nama_panggilan' => 'Pdt. Budi',
            'nama_lengkap'   => 'Pdt. Budi Santoso, S.Th.',
            'tempat_lahir'   => 'Surabaya',
            'tanggal_lahir'  => '1979-02-03',
            'jabatan'        => 'Gembala Sidang',
            'kategori'       => 'gembala_sidang',
            'status'         => 'publish',
        ], $headers)->assertOk();

        $row = Pengurus::find($id);
        $this->assertSame('Pdt. Budi Santoso, S.Th.', $row->nama);
        $this->assertSame('Pdt. Budi', $row->nama_panggilan);
        $this->assertSame('Surabaya', $row->tempat_lahir);
        $this->assertSame('1979-02-03', $row->tanggal_lahir->format('Y-m-d'));
    }
}
