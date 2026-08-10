<?php

namespace Tests\Feature;

use App\Models\Bidang;
use App\Models\GaleriAlbum;
use App\Models\Komisi;
use App\Models\Pengurus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Test Dokumentasi Kegiatan — album galeri dapat dikaitkan ke Komisi/Bidang.
 *
 * Menjaga agar: admin bisa mengaitkan album (komisi XOR bidang, bukan keduanya),
 * detail komisi/bidang publik hanya memuat album publish (+ foto),
 * detail komisi memuat pengurus (susunan pengurus) publish,
 * dan menghapus komisi/bidang TIDAK menghapus album (nullOnDelete).
 */
class GaleriAlbumLinkingTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-gal',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    private function komisi(string $nama = 'Komisi Pemuda'): Komisi
    {
        return Komisi::create(['nama' => $nama, 'status' => 'publish']);
    }

    private function bidang(string $nama = 'Bidang Musik'): Bidang
    {
        return Bidang::create(['nama' => $nama, 'ketua' => 'Bpk. X', 'status' => 'publish']);
    }

    private function album(array $overrides = []): GaleriAlbum
    {
        return GaleriAlbum::create(array_merge([
            'judul'   => 'Dokumentasi Uji',
            'status'  => 'publish',
        ], $overrides));
    }

    public function test_admin_bisa_kaitkan_album_ke_komisi_atau_bidang(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $bidang  = $this->bidang();
        $headers = ['Accept' => 'application/json'];

        // Album ke komisi
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'    => 'Kegiatan Pemuda',
            'status'   => 'publish',
            'komisi_id' => $komisi->id,
        ], $headers)->assertCreated()->json('data');

        $this->assertSame($komisi->id, GaleriAlbum::find($created['id'])->komisi_id);
        $this->assertNull(GaleriAlbum::find($created['id'])->bidang_id);

        // Album ke bidang
        $created2 = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'     => 'Kegiatan Musik',
            'status'    => 'publish',
            'bidang_id' => $bidang->id,
        ], $headers)->assertCreated()->json('data');

        $this->assertSame($bidang->id, GaleriAlbum::find($created2['id'])->bidang_id);
        $this->assertNull(GaleriAlbum::find($created2['id'])->komisi_id);
    }

    public function test_album_tidak_bisa_dikaitkan_ke_komisi_dan_bidang_sekaligus(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $bidang  = $this->bidang();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'     => 'Dokumentasi Ganda',
            'status'    => 'publish',
            'komisi_id' => $komisi->id,
            'bidang_id' => $bidang->id,
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('komisi_id');
    }

    public function test_edit_album_bisa_mengganti_atau_melepas_kaitan(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $bidang  = $this->bidang();
        $headers = ['Accept' => 'application/json'];

        $album = $this->album(['komisi_id' => $komisi->id]);

        // Pindah kaitan ke bidang
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$album->id}", [
            'judul'     => 'Dokumentasi Diubah',
            'status'    => 'publish',
            'komisi_id' => null,
            'bidang_id' => $bidang->id,
        ], $headers)->assertOk();

        $album->refresh();
        $this->assertNull($album->komisi_id);
        $this->assertSame($bidang->id, $album->bidang_id);

        // Lepas semua kaitan
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$album->id}", [
            'judul'     => 'Dokumentasi Lepas',
            'status'    => 'publish',
            'komisi_id' => null,
            'bidang_id' => null,
        ], $headers)->assertOk();

        $album->refresh();
        $this->assertNull($album->komisi_id);
        $this->assertNull($album->bidang_id);
    }

    public function test_publik_detail_komisi_hanya_memuat_album_publish_dan_pengurus_publish(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        // Album publish + draft
        $this->album(['judul' => 'Publish', 'status' => 'publish', 'komisi_id' => $komisi->id]);
        $this->album(['judul' => 'Draft', 'status' => 'draft', 'komisi_id' => $komisi->id]);

        // Pengurus publish + draft
        Pengurus::create(['nama' => 'Pengurus Publish', 'nama_lengkap' => 'Pengurus Publish', 'jabatan' => 'Ketua', 'kategori' => 'komisi', 'komisi_id' => $komisi->id, 'status' => 'publish', 'urutan' => 1]);
        Pengurus::create(['nama' => 'Pengurus Draft', 'nama_lengkap' => 'Pengurus Draft', 'jabatan' => 'Anggota', 'kategori' => 'komisi', 'komisi_id' => $komisi->id, 'status' => 'draft', 'urutan' => 2]);

        // actingAs() persisten dalam satu test → bersihkan guard agar anonim
        auth()->forgetGuards();

        $detail = $this->getJson("/api/komisi/{$komisi->id}")->assertOk()->json();

        $this->assertCount(1, $detail['galeri_albums']);
        $this->assertSame('Publish', $detail['galeri_albums'][0]['judul']);

        $this->assertCount(1, $detail['pengurus']);
        $this->assertSame('Pengurus Publish', $detail['pengurus'][0]['nama_lengkap']);
    }

    public function test_publik_detail_bidang_hanya_memuat_album_publish(): void
    {
        $admin   = $this->admin();
        $bidang  = $this->bidang();
        $headers = ['Accept' => 'application/json'];

        $this->album(['judul' => 'Publish', 'status' => 'publish', 'bidang_id' => $bidang->id]);
        $this->album(['judul' => 'Draft', 'status' => 'draft', 'bidang_id' => $bidang->id]);

        auth()->forgetGuards();

        $detail = $this->getJson("/api/bidang/{$bidang->id}")->assertOk()->json();

        $this->assertCount(1, $detail['galeri_albums']);
        $this->assertSame('Publish', $detail['galeri_albums'][0]['judul']);
    }

    public function test_hapus_komisi_tidak_menghapus_album(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $album = $this->album(['komisi_id' => $komisi->id]);

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/komisi/{$komisi->id}", headers: $headers)->assertOk();

        // Album tetap ada, kaitannya dilepas (nullOnDelete)
        $album->refresh();
        $this->assertNull($album->komisi_id);
        $this->assertSame('Dokumentasi Uji', $album->judul);
    }
}
