<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Keuangan;
use App\Models\JadwalIbadah;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JemaatTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test that guests cannot access the jemaat dashboard.
     */
    public function test_guest_cannot_access_jemaat_dashboard(): void
    {
        $response = $this->get('/jemaat/dashboard');

        $response->assertRedirect('/login');
    }

    /**
     * Test that an admin cannot access the jemaat dashboard (or receives 403).
     */
    public function test_admin_cannot_access_jemaat_dashboard(): void
    {
        $user = User::factory()->create([
            'role' => 'admin',
        ]);

        $response = $this->actingAs($user)->get('/jemaat/dashboard');

        $response->assertStatus(403);
    }

    /**
     * Test that a jemaat can access the jemaat dashboard and sees their data.
     */
    public function test_jemaat_can_access_jemaat_dashboard(): void
    {
        $user = User::factory()->create([
            'role' => 'anggota',
        ]);

        // Create some sample data
        JadwalIbadah::create([
            'nama_ibadah' => 'Ibadah Raya 1',
            'jenis_ibadah' => 'raya',
            'hari' => 'Minggu',
            'jam_mulai' => '09:00:00',
            'pendeta' => 'Pdt. Budi',
            'lokasi' => 'Main Hall',
        ]);

        $response = $this->actingAs($user)->get('/jemaat/dashboard');

        $response->assertStatus(200);
        $response->assertSee('Ibadah Raya 1');
        $response->assertSee('Ringkasan Keuangan');
    }

    /**
     * Test that a jemaat can access the ringkasan keuangan but cannot see detail listing.
     */
    public function test_jemaat_can_access_ringkasan_keuangan(): void
    {
        $user = User::factory()->create([
            'role' => 'anggota',
        ]);

        Keuangan::create([
            'user_id' => $user->id,
            'jenis' => 'pemasukan',
            'nominal' => 1500000.00,
            'keterangan' => 'Persembahan Kasih Rahasia',
            'tanggal_transaksi' => '2026-07-19',
        ]);

        // Jemaat accesses jemaat keuangan
        $response = $this->actingAs($user)->get('/jemaat/keuangan');
        $response->assertStatus(200);
        $response->assertSee('Rp 1.500.000'); // Sum is visible
        $response->assertDontSee('Persembahan Kasih Rahasia'); // Detail description is hidden

        // Jemaat tries to access admin keuangan listing
        $responseAdmin = $this->actingAs($user)->get('/admin/keuangan');
        $responseAdmin->assertStatus(403);
    }
}
