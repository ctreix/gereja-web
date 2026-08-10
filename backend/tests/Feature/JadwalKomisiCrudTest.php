<?php

namespace Tests\Feature;

use App\Models\JadwalKomisi;
use App\Models\Komisi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Test fitur Jadwal Komisi (tabel jadwal_komisi).
 *
 * Menjaga agar: CRUD admin berfungsi penuh, publik hanya melihat publish,
 * kombinasi (komisi_id, hari, jam_mulai) unik di lapisan validasi,
 * normalisasi jam (8:00 → 08:00), dan halaman detail komisi memuat
 * relasi jadwal pelayanan.
 */
class JadwalKomisiCrudTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-jk',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    private function komisi(string $nama = 'Komisi Pemuda'): Komisi
    {
        return Komisi::create([
            'nama'   => $nama,
            'status' => 'publish',
        ]);
    }

    private function payload(int $komisiId, array $overrides = []): array
    {
        return array_merge([
            'komisi_id'      => $komisiId,
            'nama_kegiatan'  => 'Ibadah Komisi Pemuda',
            'hari'           => 'Minggu',
            'jam_mulai'      => '08:00',
            'lokasi'         => 'Ruang Pemuda',
            'status'         => 'publish',
        ], $overrides);
    }

    public function test_admin_bisa_crud_jadwal_komisi(): void
    {
        $admin  = $this->admin();
        $komisi = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        // CREATE → 201 + id
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)
            ->assertCreated()
            ->json('data');
        $id = $created['id'];

        $this->assertSame('Ibadah Komisi Pemuda', JadwalKomisi::find($id)->nama_kegiatan);
        $this->assertSame($komisi->id, JadwalKomisi::find($id)->komisi_id);

        // SHOW → data ASLI + relasi komisi
        $this->actingAs($admin, 'sanctum')->getJson("/api/admin/jadwal-komisi/{$id}", $headers)
            ->assertOk()
            ->assertJsonPath('nama_kegiatan', 'Ibadah Komisi Pemuda')
            ->assertJsonPath('komisi.id', $komisi->id);

        // UPDATE → PERSIST ke DB
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/jadwal-komisi/{$id}", $this->payload($komisi->id, [
            'nama_kegiatan' => 'Latihan Musik',
            'hari'          => 'Sabtu',
            'jam_mulai'     => '16:00',
        ]), $headers)->assertOk();

        $this->assertSame('Latihan Musik', JadwalKomisi::find($id)->nama_kegiatan);
        $this->assertSame('Sabtu', JadwalKomisi::find($id)->hari);
        $this->assertSame('16:00', JadwalKomisi::find($id)->jam_mulai);

        // DELETE → row BENAR-BENAR terhapus
        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/jadwal-komisi/{$id}", headers: $headers)->assertOk();
        $this->assertNull(JadwalKomisi::find($id));
    }

    public function test_duplikat_komisi_hari_jam_ditolak_422(): void
    {
        $admin  = $this->admin();
        $komisi = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)->assertCreated();

        // Jadwal kedua — komisi + hari + jam yang sama → 422
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Komisi LAIN boleh memakai hari+jam yang sama (ibadah komisi lain di jam sama)
        $komisi2 = $this->komisi('Komisi Wanita');
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi2->id), $headers)
            ->assertCreated();
    }

    public function test_edit_tidak_bisa_menjadi_duplikat_tapi_bisa_perbarui_diri_sendiri(): void
    {
        $admin  = $this->admin();
        $komisi = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $a = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)->assertCreated()->json('data');
        $b = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, [
            'nama_kegiatan' => 'Latihan Musik',
            'hari'          => 'Sabtu',
            'jam_mulai'     => '16:00',
        ]), $headers)->assertCreated()->json('data');

        // Edit jadwal B menjadi duplikat A (komisi+hari+jam sama) → 422
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/jadwal-komisi/{$b['id']}", $this->payload($komisi->id), $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Edit jadwal A dengan data yang sama (ignore diri sendiri) → OK
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/jadwal-komisi/{$a['id']}", $this->payload($komisi->id), $headers)
            ->assertOk();
    }

    public function test_public_hanya_melihat_publish_dengan_relasi_komisi(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, ['status' => 'publish']), $headers)->assertCreated();
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, [
            'nama_kegiatan' => 'Latihan (Draft)',
            'hari'          => 'Sabtu',
            'jam_mulai'     => '16:00',
            'status'        => 'draft',
        ]), $headers)->assertCreated();

        // actingAs() bersifat persisten dalam satu test (memanggil shouldUse) →
        // bersihkan guard agar request berikutnya benar-benar anonim.
        auth()->forgetGuards();

        $items = $this->getJson('/api/jadwal-komisi')->assertOk()->json();

        $this->assertCount(1, $items);
        $this->assertSame('Ibadah Komisi Pemuda', $items[0]['nama_kegiatan']);
        $this->assertSame($komisi->id, $items[0]['komisi']['id']);
        $this->assertSame($komisi->nama, $items[0]['komisi']['nama']);
    }

    public function test_normalisasi_jam_input_pendek_dan_format_invalid(): void
    {
        $admin  = $this->admin();
        $komisi = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        // "8:00" → tersimpan "08:00"
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, ['jam_mulai' => '8:00']), $headers)
            ->assertCreated();
        $this->assertSame('08:00', JadwalKomisi::where('komisi_id', $komisi->id)->first()->jam_mulai);

        // Duplikat "08:00" setelah "8:00" → 422 (aturan unik melihat nilai ternormalisasi)
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('hari');

        // Format tidak valid → 422 di field jam_mulai
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, [
            'hari'      => 'Jumat',
            'jam_mulai' => 'nanti malam',
        ]), $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('jam_mulai');
    }

    public function test_komisi_detail_memuat_jadwal_pelayanan_publish(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)->assertCreated();
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id, [
            'nama_kegiatan' => 'Latihan (Draft)',
            'hari'          => 'Sabtu',
            'jam_mulai'     => '16:00',
            'status'        => 'draft',
        ]), $headers)->assertCreated();

        // actingAs() bersifat persisten dalam satu test → bersihkan guard agar
        // request berikutnya benar-benar anonim.
        auth()->forgetGuards();

        // Publik: hanya jadwal publish yang ikut dalam respons detail komisi
        $detail = $this->getJson("/api/komisi/{$komisi->id}")->assertOk()->json();

        $this->assertCount(1, $detail['jadwal_komisi']);
        $this->assertSame('Ibadah Komisi Pemuda', $detail['jadwal_komisi'][0]['nama_kegiatan']);
    }

    public function test_hapus_komisi_menghapus_jadwalnya_cascade(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/jadwal-komisi', $this->payload($komisi->id), $headers)
            ->assertCreated()
            ->json('data');

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/komisi/{$komisi->id}", headers: $headers)->assertOk();

        $this->assertNull(JadwalKomisi::find($created['id']));
    }
}
