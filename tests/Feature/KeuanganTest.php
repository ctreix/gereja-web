<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KeuanganTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that guests (unauthenticated users) are redirected to the login page.
     */
    public function test_guest_cannot_access_keuangan(): void
    {
        $response = $this->get('/admin/keuangan');

        $response->assertRedirect('/login');
    }

    /**
     * Test that authenticated users with a non-admin role cannot access keuangan and receive a 403.
     */
    public function test_non_admin_cannot_access_keuangan(): void
    {
        $user = User::factory()->create([
            'role' => 'anggota',
        ]);

        $response = $this->actingAs($user)->get('/admin/keuangan');

        $response->assertStatus(403);
        $response->assertSeeText('Maaf, Anda tidak memiliki hak akses untuk halaman ini.');
    }

    /**
     * Test that authenticated users with the admin role can access keuangan.
     */
    public function test_admin_can_access_keuangan(): void
    {
        $user = User::factory()->create([
            'role' => 'admin',
        ]);

        $response = $this->actingAs($user)->get('/admin/keuangan');

        $response->assertStatus(200);
    }
}
