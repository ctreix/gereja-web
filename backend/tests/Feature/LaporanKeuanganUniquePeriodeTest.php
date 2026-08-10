<?php

namespace Tests\Feature;

use App\Models\LaporanKeuangan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Regression test — validasi unik kombinasi (bulan, tahun) pada Laporan Keuangan.
 *
 * Aturan: satu laporan per periode (bulan + tahun). Dijaga di 3 lapisan:
 * 1. Frontend (banner + blokir submit) — dapat dilewati request langsung.
 * 2. Backend (Rule::unique di store/update) — lapisan API, pesan 422 jelas.
 * 3. Database (unique index bulan+tahun) — pengaman terakhir vs race condition.
 */
class LaporanKeuanganUniquePeriodeTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-laporan',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    private function payload(int $bulan = 2, int $tahun = 2026): array
    {
        return [
            'judul'    => 'Laporan Uji',
            'periode'  => 'Februari 2026',
            'bulan'    => $bulan,
            'tahun'    => $tahun,
            'status'   => 'publish',
            'rincian'  => [],
        ];
    }

    public function test_tidak_bisa_membuat_laporan_duplikat_bulan_tahun(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload())
            ->assertCreated();

        // Laporan kedua dengan (bulan, tahun) sama → 422 + pesan error pada field bulan
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload())
            ->assertStatus(422)
            ->assertJsonValidationErrors('bulan');

        $this->assertSame(1, LaporanKeuangan::count());
    }

    public function test_bisa_membuat_laporan_periode_baru(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload(2, 2026))
            ->assertCreated();
        // Bulan sama, tahun berbeda → bukan duplikat
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload(2, 2027))
            ->assertCreated();

        $this->assertSame(2, LaporanKeuangan::count());
    }

    public function test_tidak_bisa_mengedit_laporan_menjadi_duplikat(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // Dua laporan dengan periode berbeda
        $a = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload(2, 2026))->json('data');
        $b = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/laporan-keuangan', $this->payload(3, 2026))->json('data');

        // Edit B menjadi (2, 2026) — bentrok dengan A → 422
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/laporan-keuangan/{$b['id']}", $this->payload(2, 2026))
            ->assertStatus(422)
            ->assertJsonValidationErrors('bulan');

        // Edit A dengan periode miliknya sendiri → tetap sukses (ignore id sendiri)
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/laporan-keuangan/{$a['id']}", $this->payload(2, 2026))
            ->assertOk();

        // Edit B ke periode lain yang kosong → sukses
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/laporan-keuangan/{$b['id']}", $this->payload(4, 2026))
            ->assertOk();
    }
}
