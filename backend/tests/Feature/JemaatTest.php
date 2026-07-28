<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\JadwalIbadah;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JemaatTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that guests cannot access the jemaat dashboard.
     * API route returns JSON 401 for unauthenticated requests.
     */
    public function test_guest_cannot_access_jemaat_dashboard(): void
    {
        $response = $this->getJson('/api/jemaat/dashboard');

        $response->assertStatus(401);
    }

    /**
     * Test that an admin cannot access the jemaat dashboard (or receives 403).
     */
    public function test_admin_cannot_access_jemaat_dashboard(): void
    {
        $user = User::factory()->create([
            'role' => 'admin',
        ]);

        $response = $this->actingAs($user)->getJson('/api/jemaat/dashboard');

        $response->assertStatus(403);
    }

    /**
     * Test that a jemaat can access the jemaat dashboard and sees their data.
     */
    public function test_jemaat_can_access_jemaat_dashboard(): void
    {
        $user = User::factory()->create([
            'role' => 'member',
        ]);

        // Create some sample data
        JadwalIbadah::create([
            'nama_ibadah' => 'Ibadah Raya 1',
            'hari' => 'Minggu',
            'jam_mulai' => '09:00:00',
            'pendeta' => 'Pdt. Budi',
            'lokasi' => 'Main Hall',
        ]);

        $response = $this->actingAs($user)->getJson('/api/jemaat/dashboard');

        $response->assertStatus(200);
        $response->assertJsonFragment(['nama_ibadah' => 'Ibadah Raya 1']);
    }

}
