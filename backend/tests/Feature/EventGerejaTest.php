<?php

namespace Tests\Feature;

use App\Models\EventGereja;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Event Gereja (revisi klien 2026-10-28): CRUD admin + visibilitas publik.
 */
class EventGerejaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
    }

    private function admin(): User
    {
        return User::create(['name' => 'Admin Uji', 'username' => 'admin-event', 'password' => 'AdminUji123!', 'role' => 'admin']);
    }

    private function member(): User
    {
        return User::create(['name' => 'Jemaat Uji', 'username' => 'jemaat-event', 'password' => 'Jemaat123!', 'role' => 'member']);
    }

    private function poster(int $w = 1080, int $h = 1350): UploadedFile
    {
        return UploadedFile::fake()->image('poster.jpg', $w, $h);
    }

    public function test_admin_dapat_menambah_event_dengan_cover_potret(): void
    {
        $res = $this->actingAs($this->admin(), 'sanctum')
            ->post('/api/admin/event', [
                'nama'      => 'Retreat Pemuda 2026',
                'deskripsi' => "Retreat tahunan.\nDaftar di sekretariat.",
                'status'    => 'publish',
                'cover'     => $this->poster(),
            ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.nama', 'Retreat Pemuda 2026');

        $raw = EventGereja::firstOrFail()->getRawOriginal('cover');
        Storage::disk('public')->assertExists($raw);
        $this->assertStringContainsString('/storage/event/', $res->json('data.cover'));
    }

    public function test_cover_terlalu_kecil_ditolak(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->post('/api/admin/event', [
                'nama' => 'Event', 'status' => 'publish', 'cover' => $this->poster(400, 400),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('cover');
    }

    public function test_nama_wajib(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/event', ['status' => 'publish'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('nama');
    }

    public function test_publik_hanya_melihat_publish_yang_belum_lewat(): void
    {
        EventGereja::create(['nama' => 'Tampil', 'status' => 'publish']);
        EventGereja::create(['nama' => 'Masih berlaku', 'status' => 'publish', 'tampil_sampai' => now('Asia/Jakarta')->toDateString()]);
        $draft = EventGereja::create(['nama' => 'Draft', 'status' => 'draft']);
        $lewat = EventGereja::create(['nama' => 'Sudah lewat', 'status' => 'publish', 'tampil_sampai' => now('Asia/Jakarta')->subDay()->toDateString()]);

        $nama = collect($this->getJson('/api/event')->assertOk()->json())->pluck('nama')->sort()->values()->all();
        $this->assertSame(['Masih berlaku', 'Tampil'], $nama);

        $this->getJson("/api/event/{$draft->id}")->assertNotFound();
        $this->getJson("/api/event/{$lewat->id}")->assertNotFound();
    }

    public function test_admin_melihat_semua_termasuk_draft_dan_lewat(): void
    {
        EventGereja::create(['nama' => 'Draft', 'status' => 'draft']);
        EventGereja::create(['nama' => 'Lewat', 'status' => 'publish', 'tampil_sampai' => now('Asia/Jakarta')->subDay()->toDateString()]);

        $this->actingAs($this->admin(), 'sanctum')->getJson('/api/admin/event')->assertOk()->assertJsonCount(2);
    }

    public function test_member_tidak_bisa_mengelola_event(): void
    {
        $this->actingAs($this->member(), 'sanctum')
            ->postJson('/api/admin/event', ['nama' => 'X', 'status' => 'publish'])
            ->assertForbidden();
    }

    public function test_ganti_cover_menghapus_file_lama_dan_hapus_event_membersihkan_file(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin, 'sanctum')->post('/api/admin/event', [
            'nama' => 'Natal 2026', 'status' => 'publish', 'cover' => $this->poster(),
        ], ['Accept' => 'application/json'])->assertCreated();
        $event = EventGereja::firstOrFail();
        $lama = $event->getRawOriginal('cover');

        // Update multipart memakai _method=PUT (pola sama dengan Berita)
        $this->actingAs($admin, 'sanctum')->post("/api/admin/event/{$event->id}", [
            '_method' => 'PUT', 'nama' => 'Natal 2026', 'status' => 'publish', 'cover' => $this->poster(1600, 900),
        ], ['Accept' => 'application/json'])->assertOk();

        $baru = $event->fresh()->getRawOriginal('cover');
        Storage::disk('public')->assertMissing($lama);
        Storage::disk('public')->assertExists($baru);

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/event/{$event->id}")->assertOk();
        Storage::disk('public')->assertMissing($baru);
        $this->assertSame(0, EventGereja::count());
    }
}
