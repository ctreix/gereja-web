<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Admin dashboard — ringkasan data admin-only.
 *
 * Menjaga agar endpoint /api/admin/dashboard mengembalikan total_member
 * (jumlah akun role 'member') dengan benar untuk stat card Member.
 */
class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_menampilkan_total_member(): void
    {
        $admin = User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-uji',
            'password' => Hash::make('AdminUji123!'),
            'role'     => 'admin',
        ]);

        User::create(['name' => 'Member 1', 'username' => 'member1', 'password' => Hash::make('rahasia123'), 'role' => 'member']);
        User::create(['name' => 'Member 2', 'username' => 'member2', 'password' => Hash::make('rahasia123'), 'role' => 'member']);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('total_member', 2)
            ->assertJsonPath('total_users', 3);
    }

    public function test_dashboard_hanya_bisa_diakses_admin(): void
    {
        $member = User::create([
            'name'     => 'Member Biasa',
            'username' => 'member-biasa',
            'password' => Hash::make('rahasia123'),
            'role'     => 'member',
        ]);

        $this->actingAs($member, 'sanctum')
            ->getJson('/api/admin/dashboard')
            ->assertForbidden();
    }
}
