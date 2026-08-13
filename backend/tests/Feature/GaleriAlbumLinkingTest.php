<?php

namespace Tests\Feature;

use App\Models\Bidang;
use App\Models\GaleriAlbum;
use App\Models\Komisi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Test Dokumentasi Kegiatan — album galeri dapat dikaitkan ke Komisi/Bidang
 * via checkbox many-to-many (pivot galeri_album_komisi / galeri_album_bidang).
 *
 * Menjaga agar: admin bisa mengaitkan album ke banyak komisi/bidang sekaligus,
 * detail komisi/bidang publik hanya memuat album publish (+ foto),
 * dan menghapus komisi/bidang TIDAK menghapus album (pivot cascade).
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
        return Bidang::create(['nama' => $nama, 'status' => 'publish']);
    }

    private function album(array $overrides = []): GaleriAlbum
    {
        return GaleriAlbum::create(array_merge([
            'judul'          => 'Dokumentasi Uji',
            'status'         => 'publish',
            'tampil_beranda' => true,
        ], $overrides));
    }

    public function test_admin_bisa_kaitkan_album_ke_banyak_komisi_dan_bidang(): void
    {
        $admin   = $this->admin();
        $komisi1 = $this->komisi('Komisi Pemuda');
        $komisi2 = $this->komisi('Komisi Wanita');
        $bidang1 = $this->bidang('Bidang Musik');
        $bidang2 = $this->bidang('Bidang Multimedia');
        $headers = ['Accept' => 'application/json'];

        // Satu album dikaitkan ke 2 komisi + 2 bidang sekaligus
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'          => 'Kegiatan Bersama',
            'status'         => 'publish',
            'komisi_ids'     => [$komisi1->id, $komisi2->id],
            'bidang_ids'     => [$bidang1->id, $bidang2->id],
        ], $headers)->assertCreated()->json('data');

        $album = GaleriAlbum::find($created['id']);
        $this->assertSame(
            [$komisi1->id, $komisi2->id],
            $album->komisis()->orderBy('komisi_id')->pluck('komisi_id')->all()
        );
        $this->assertSame(
            [$bidang1->id, $bidang2->id],
            $album->bidangs()->orderBy('bidang_id')->pluck('bidang_id')->all()
        );
    }

    public function test_edit_album_bisa_mengganti_kaitan(): void
    {
        $admin   = $this->admin();
        $komisi1 = $this->komisi('Komisi Pemuda');
        $komisi2 = $this->komisi('Komisi Wanita');
        $bidang1 = $this->bidang('Bidang Musik');
        $headers = ['Accept' => 'application/json'];

        $album = $this->album();
        $album->komisis()->sync([$komisi1->id]);

        // Ganti kaitan: lepas komisi1, tambah komisi2 + bidang1
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$album->id}", [
            'judul'      => 'Dokumentasi Diubah',
            'status'     => 'publish',
            'komisi_ids' => [$komisi2->id],
            'bidang_ids' => [$bidang1->id],
        ], $headers)->assertOk();

        $album->refresh();
        $this->assertSame([$komisi2->id], $album->komisis()->pluck('komisi_id')->all());
        $this->assertSame([$bidang1->id], $album->bidangs()->pluck('bidang_id')->all());
    }

    public function test_edit_tanpa_field_kaitan_tidak_mengubah_pivot(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        $album = $this->album();
        $album->komisis()->sync([$komisi->id]);

        // PUT sebagian (mis. toggle status) TIDAK boleh menghapus kaitan
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$album->id}", [
            'status' => 'draft',
        ], $headers)->assertOk();

        $album->refresh();
        $this->assertSame([$komisi->id], $album->komisis()->pluck('komisi_id')->all());
    }

    public function test_publik_detail_komisi_hanya_memuat_album_publish(): void
    {
        $admin   = $this->admin();
        $komisi  = $this->komisi();
        $headers = ['Accept' => 'application/json'];

        // Album publish + draft, keduanya dikaitkan ke komisi
        $pub = $this->album(['judul' => 'Publish', 'status' => 'publish']);
        $pub->komisis()->sync([$komisi->id]);
        $draft = $this->album(['judul' => 'Draft', 'status' => 'draft']);
        $draft->komisis()->sync([$komisi->id]);

        // Album tanpa kaitan — tidak boleh muncul
        $this->album(['judul' => 'Tanpa Kaitan']);

        auth()->forgetGuards();

        $detail = $this->getJson("/api/komisi/{$komisi->id}")->assertOk()->json();

        $this->assertCount(1, $detail['galeri_albums']);
        $this->assertSame('Publish', $detail['galeri_albums'][0]['judul']);
    }

    public function test_publik_detail_bidang_hanya_memuat_album_publish(): void
    {
        $admin   = $this->admin();
        $bidang  = $this->bidang();
        $headers = ['Accept' => 'application/json'];

        $pub = $this->album(['judul' => 'Publish', 'status' => 'publish']);
        $pub->bidangs()->sync([$bidang->id]);
        $draft = $this->album(['judul' => 'Draft', 'status' => 'draft']);
        $draft->bidangs()->sync([$bidang->id]);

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

        $album = $this->album();
        $album->komisis()->sync([$komisi->id]);

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/komisi/{$komisi->id}", headers: $headers)->assertOk();

        // Album tetap ada, kaitannya terlepas (pivot cascade)
        $album->refresh();
        $this->assertSame('Dokumentasi Uji', $album->judul);
        $this->assertCount(0, $album->komisis);
    }
}
