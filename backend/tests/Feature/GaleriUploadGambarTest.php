<?php

namespace Tests\Feature;

use App\Models\GaleriAlbum;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Test upload gambar galeri — memastikan ImageValidation benar-benar dimuat &
 * dijalankan. Regresi: syntax error di ImageValidation.php membuat SEMUA
 * upload gambar 500 di production, tanpa ada test yang gagal.
 */
class GaleriUploadGambarTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-upload',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    public function test_buat_album_dengan_cover_valid_berhasil(): void
    {
        Storage::fake('public');

        $res = $this->actingAs($this->admin(), 'sanctum')->post('/api/admin/galeri', [
            'judul'       => 'Jalan Sehat',
            'status'      => 'draft',
            'cover_image' => UploadedFile::fake()->image('cover.jpg', 1600, 1200),
        ], ['Accept' => 'application/json']);

        $res->assertCreated();
        Storage::disk('public')->assertExists(GaleriAlbum::first()->getRawOriginal('cover_image'));
    }

    public function test_cover_rasio_salah_ditolak_422(): void
    {
        Storage::fake('public');

        $this->actingAs($this->admin(), 'sanctum')->post('/api/admin/galeri', [
            'judul'       => 'Rasio Salah',
            'status'      => 'draft',
            'cover_image' => UploadedFile::fake()->image('cover.jpg', 1600, 900),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('cover_image');
    }

    public function test_upload_foto_galeri_valid_berhasil(): void
    {
        Storage::fake('public');
        $album = GaleriAlbum::create(['judul' => 'Album Uji', 'status' => 'draft']);

        $this->actingAs($this->admin(), 'sanctum')->post('/api/admin/galeri-foto', [
            'album_id' => $album->id,
            'image'    => UploadedFile::fake()->image('foto.jpg', 1200, 800),
        ], ['Accept' => 'application/json'])->assertCreated();
    }
}
