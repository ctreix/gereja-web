<?php

namespace Tests\Feature;

use App\Models\Bidang;
use App\Models\JadwalIbadah;
use App\Models\Komisi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Regression test — validasi unik entitas master (pola sama dengan laporan keuangan):
 * 1. JadwalIbadah: kombinasi (hari, jam_mulai) harus unik.
 * 2. Komisi: nama harus unik.
 * 3. Bidang: nama harus unik.
 *
 * Dijaga di 3 lapisan: frontend (jika ada), backend (Rule::unique → 422),
 * database (unique index → pengaman race condition).
 */
class MasterDataUniqueConstraintTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-master',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    // ─── Jadwal Ibadah: (hari, jam_mulai) ──────────────────────────────────

    public function test_jadwal_tidak_bisa_duplikat_hari_jam(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $payload = ['nama_ibadah' => 'Ibadah Raya', 'hari' => 'Minggu', 'jam_mulai' => '08:00', 'pendeta' => 'Pdt. A', 'status' => 'publish'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', $payload, $headers)->assertCreated();

        // Hari + jam sama → 422
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', $payload, $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Hari sama, jam berbeda → boleh
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [...$payload, 'nama_ibadah' => 'Ibadah Raya 2', 'jam_mulai' => '10:00'], $headers)
            ->assertCreated();

        $this->assertSame(2, JadwalIbadah::count());
    }

    public function test_jadwal_tidak_bisa_edit_menjadi_duplikat(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $base = ['nama_ibadah' => 'Ibadah', 'pendeta' => 'Pdt. A', 'status' => 'publish'];
        $a = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [...$base, 'hari' => 'Minggu', 'jam_mulai' => '08:00'], $headers)->json('data');
        $b = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [...$base, 'hari' => 'Sabtu', 'jam_mulai' => '17:00'], $headers)->json('data');

        // Edit B → (Minggu, 08:00) bentrok dengan A → 422
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/jadwal/{$b['id']}", [...$base, 'hari' => 'Minggu', 'jam_mulai' => '08:00'], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Edit A tetap (Minggu, 08:00) → periode miliknya sendiri → sukses
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/jadwal/{$a['id']}", [...$base, 'hari' => 'Minggu', 'jam_mulai' => '08:00'], $headers)
            ->assertOk();
    }

    public function test_jam_mulai_dinormalisasi_ke_format_h_i(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // Input "8:00" (tanpa leading zero) → tersimpan sebagai "08:00"
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [
            'nama_ibadah' => 'Ibadah Raya Pagi', 'hari' => 'Minggu', 'jam_mulai' => '8:00',
            'pendeta'     => 'Pdt. A', 'status' => 'publish',
        ], $headers)->assertCreated()->json('data');

        $this->assertSame('08:00', substr((string) $created['jam_mulai'], 0, 5));

        // Duplikat dengan format "08:00" (sudah normal) tetap terdeteksi → 422
        // (membuktikan Rule::unique membandingkan nilai ternormalisasi)
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [
            'nama_ibadah' => 'Ibadah Raya Sore', 'hari' => 'Minggu', 'jam_mulai' => '08:00',
            'pendeta'     => 'Pdt. B', 'status' => 'publish',
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Format tidak valid → 422 dengan pesan jelas di field jam_mulai
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal', [
            'nama_ibadah' => 'Ibadah Malam', 'hari' => 'Jumat', 'jam_mulai' => 'nanti malam',
            'pendeta'     => 'Pdt. C', 'status' => 'publish',
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('jam_mulai');
    }

    // ─── Komisi: nama unik ─────────────────────────────────────────────────

    public function test_komisi_nama_harus_unik(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $payload = ['nama' => 'Komisi Pemuda', 'status' => 'publish'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/komisi', $payload, $headers)->assertCreated();

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/komisi', $payload, $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('nama');

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/komisi', [...$payload, 'nama' => 'Komisi Wanita'], $headers)
            ->assertCreated();

        $this->assertSame(2, Komisi::count());
    }

    public function test_komisi_tidak_bisa_edit_menjadi_duplikat(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $a = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/komisi', ['nama' => 'Komisi Pemuda', 'status' => 'publish'], $headers)->json('data');
        $b = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/komisi', ['nama' => 'Komisi Wanita', 'status' => 'publish'], $headers)->json('data');

        // Edit B → nama milik A → 422
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/komisi/{$b['id']}", ['nama' => 'Komisi Pemuda', 'status' => 'publish'], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('nama');

        // Edit A tetap nama miliknya → sukses
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/komisi/{$a['id']}", ['nama' => 'Komisi Pemuda', 'status' => 'draft'], $headers)
            ->assertOk();
    }

    // ─── Bidang: nama unik ─────────────────────────────────────────────────

    public function test_bidang_nama_harus_unik(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $payload = ['nama' => 'Bidang Musik', 'ketua' => 'Bpk. X', 'status' => 'publish'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/bidang', $payload, $headers)->assertCreated();

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/bidang', $payload, $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('nama');

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/bidang', [...$payload, 'nama' => 'Bidang Multimedia'], $headers)
            ->assertCreated();

        $this->assertSame(2, Bidang::count());
    }

    public function test_bidang_tidak_bisa_edit_menjadi_duplikat(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $payload = ['ketua' => 'Bpk. X', 'status' => 'publish'];
        $a = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/bidang', [...$payload, 'nama' => 'Bidang Musik'], $headers)->json('data');
        $b = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/bidang', [...$payload, 'nama' => 'Bidang Multimedia'], $headers)->json('data');

        // Edit B → nama milik A → 422
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/bidang/{$b['id']}", [...$payload, 'nama' => 'Bidang Musik'], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('nama');

        // Edit A tetap nama miliknya → sukses
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/bidang/{$a['id']}", [...$payload, 'nama' => 'Bidang Musik', 'urutan' => 5], $headers)
            ->assertOk();
    }
}
