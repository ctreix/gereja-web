<?php

namespace Tests\Feature;

use App\Models\JadwalIbadah;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Revisi klien (2026-10-28): pendeta pada jadwal ibadah OPSIONAL.
 * Kolom DB tetap NOT NULL (tanpa migrasi) → kosong disimpan sebagai ''.
 */
class JadwalPendetaOpsionalTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-jadwal',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    public function test_jadwal_bisa_dibuat_tanpa_pendeta(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/jadwal', [
                'nama_ibadah' => 'Ibadah Raya Pagi',
                'hari'        => 'Minggu',
                'jam_mulai'   => '06:30',
                'status'      => 'publish',
            ])
            ->assertCreated();

        $this->assertSame('', JadwalIbadah::firstOrFail()->pendeta);
    }

    public function test_pendeta_bisa_dikosongkan_saat_edit(): void
    {
        $admin = $this->admin();
        $jadwal = JadwalIbadah::create([
            'nama_ibadah' => 'Ibadah Raya Pagi',
            'hari'        => 'Minggu',
            'jam_mulai'   => '06:30',
            'pendeta'     => 'Pdt. Lama',
            'lokasi'      => 'Main Hall Gereja',
            'status'      => 'publish',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/jadwal/{$jadwal->id}", [
                'nama_ibadah' => 'Ibadah Raya Pagi',
                'hari'        => 'Minggu',
                'jam_mulai'   => '06:30',
                'pendeta'     => '',
                'status'      => 'publish',
            ])
            ->assertOk();

        $this->assertSame('', $jadwal->fresh()->pendeta);
    }

    public function test_pendeta_tetap_tersimpan_bila_diisi(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/jadwal', [
                'nama_ibadah' => 'Ibadah Sore',
                'hari'        => 'Minggu',
                'jam_mulai'   => '17:00',
                'pendeta'     => '  Pdt. Baru  ',
                'status'      => 'publish',
            ])
            ->assertCreated();

        $this->assertSame('Pdt. Baru', JadwalIbadah::firstOrFail()->pendeta);
    }
}
