<?php

namespace Tests\Feature;

use App\Models\GaleriAlbum;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Test Lokasi Tampil — album galeri tampil di Beranda & Halaman Galeri
 * berdasarkan satu checkbox admin (`tampil_beranda`).
 */
class GaleriLokasiTampilTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-lok',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    private function album(array $overrides = []): GaleriAlbum
    {
        return GaleriAlbum::create(array_merge([
            'judul'          => 'Album Uji',
            'status'         => 'publish',
            'tampil_beranda' => true,
        ], $overrides));
    }

    public function test_beranda_hanya_memuat_album_yang_dicentang_beranda(): void
    {
        $this->album(['judul' => 'Di Beranda', 'tampil_beranda' => true]);
        $this->album(['judul' => 'Tidak Di Beranda', 'tampil_beranda' => false]);

        $res = $this->getJson('/api/galeri?lokasi=beranda')->assertOk()->json();

        $juduls = array_column($res, 'judul');
        $this->assertContains('Di Beranda', $juduls);
        $this->assertNotContains('Tidak Di Beranda', $juduls);
    }

    public function test_halaman_galeri_juga_memuat_album_beranda(): void
    {
        // Checkbox "Beranda" berlaku untuk Beranda DAN halaman Galeri
        $this->album(['judul' => 'A', 'tampil_beranda' => true]);
        $this->album(['judul' => 'B', 'tampil_beranda' => false]);

        $res = $this->getJson('/api/galeri?lokasi=galeri')->assertOk()->json();

        $juduls = array_column($res, 'judul');
        $this->assertContains('A', $juduls);
        $this->assertNotContains('B', $juduls);
    }

    public function test_publik_tanpa_param_lokasi_menampilkan_semua_publish(): void
    {
        $this->album(['judul' => 'A', 'tampil_beranda' => false]);
        $this->album(['judul' => 'B', 'tampil_beranda' => true]);

        $res = $this->getJson('/api/galeri')->assertOk()->json();

        $this->assertCount(2, $res);
    }

    public function test_admin_bisa_mengatur_checkbox_beranda_saat_membuat_album(): void
    {
        $admin   = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'          => 'Lokasi Beranda Saja',
            'status'         => 'publish',
            'tampil_beranda' => false,
        ], $headers)->assertCreated()->json('data');

        $album = GaleriAlbum::find($created['id']);
        $this->assertFalse((bool) $album->tampil_beranda);
    }

    public function test_admin_bisa_mengubah_checkbox_beranda(): void
    {
        $admin   = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $album = $this->album(['tampil_beranda' => true]);

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$album->id}", [
            'judul'          => 'Lokasi Diubah',
            'status'         => 'publish',
            'tampil_beranda' => false,
        ], $headers)->assertOk();

        $album->refresh();
        $this->assertFalse((bool) $album->tampil_beranda);
    }

    public function test_draft_tidak_pernah_muncul_di_beranda_atau_halaman_galeri(): void
    {
        $this->album(['judul' => 'Draft Beranda', 'status' => 'draft', 'tampil_beranda' => true]);

        $this->assertCount(0, $this->getJson('/api/galeri?lokasi=beranda')->assertOk()->json());
        $this->assertCount(0, $this->getJson('/api/galeri?lokasi=galeri')->assertOk()->json());
    }
}
