<?php

namespace Tests\Feature;

use App\Models\InformasiGereja;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Revisi klien (2026-10-28): media sosial TikTok + saklar tampil/sembunyi.
 */
class InformasiGerejaSosmedTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-info',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    public function test_data_lama_default_tampil_semua(): void
    {
        InformasiGereja::create(['instagram' => 'https://www.instagram.com/dscmbatu/']);

        $this->getJson('/api/informasi-gereja')
            ->assertOk()
            ->assertJsonPath('tampil_instagram', true)
            ->assertJsonPath('tampil_youtube', true)
            ->assertJsonPath('tampil_tiktok', true)
            ->assertJsonPath('tiktok', null);
    }

    public function test_admin_simpan_tiktok_dan_sembunyikan_youtube(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/informasi-gereja', [
                'instagram'      => 'https://www.instagram.com/dscmbatu/',
                'youtube'        => 'https://www.youtube.com/@DSCMbatu',
                'tiktok'         => 'https://www.tiktok.com/@dscmbatu',
                'tampil_youtube' => false,
                'tampil_tiktok'  => true,
            ])
            ->assertOk();

        // Link YouTube tetap tersimpan walau disembunyikan
        $this->getJson('/api/informasi-gereja')
            ->assertOk()
            ->assertJsonPath('youtube', 'https://www.youtube.com/@DSCMbatu')
            ->assertJsonPath('tampil_youtube', false)
            ->assertJsonPath('tiktok', 'https://www.tiktok.com/@dscmbatu')
            ->assertJsonPath('tampil_tiktok', true);
    }

    public function test_saklar_tampil_harus_boolean(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/informasi-gereja', ['tampil_tiktok' => 'bukan-boolean'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('tampil_tiktok');
    }
}
