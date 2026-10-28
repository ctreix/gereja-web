<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

/**
 * Admin Management — akun member akses Laporan Keuangan.
 *
 * Cakupan: CRUD member (admin-only), password ter-hash, integrasi login
 * finance (username), authorization (member tidak bisa akses admin), dan
 * keamanan token (hapus/reset → token lama mati).
 */
class MemberManagementTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-uji',
            'password' => Hash::make('AdminUji123!'),
            'role'     => 'admin',
        ]);
    }

    private function member(): User
    {
        return User::create([
            'name'     => 'Budi Santoso',
            'username' => 'budi.santoso',
            'password' => Hash::make('rahasia123'),
            'role'     => 'member',
        ]);
    }

    /** Login finance via endpoint ASLI → return token plain. */
    private function financeLogin(string $username, string $password): string
    {
        return $this->postJson('/api/finance/login', [
            'username' => $username,
            'password' => $password,
        ])->assertOk()->json('token');
    }

    public function test_admin_dapat_melihat_daftar_user(): void
    {
        $admin = $this->admin();
        $this->member();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.role', 'admin')
            ->assertJsonPath('1.username', 'budi.santoso');
    }

    public function test_admin_dapat_membuat_member_dan_password_terhash(): void
    {
        $response = $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'Siti Aminah',
                'username' => 'siti.aminah',
                'password' => 'rahasia123',
            ])
            ->assertCreated()
            ->assertJsonPath('message', 'Member berhasil ditambahkan.')
            ->assertJsonPath('data.role', 'member');

        // Password TIDAK boleh muncul di respons
        $response->assertJsonMissingPath('data.password');
        $response->assertDontSee('rahasia123');

        // Password tersimpan ter-hash (bukan plaintext) & cocok dengan input
        $member = User::where('username', 'siti.aminah')->firstOrFail();
        $this->assertNotSame('rahasia123', $member->password);
        $this->assertTrue(Hash::check('rahasia123', $member->password));
    }

    public function test_username_duplikat_ditolak(): void
    {
        $this->member();

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'Budi Lain',
                'username' => 'budi.santoso',
                'password' => 'rahasia123',
            ])
            ->assertStatus(422)
            ->assertJsonPath('message', 'Username sudah digunakan. Pilih username yang lain.');
    }

    public function test_username_case_insensitive_tidak_duplikat(): void
    {
        $this->member();

        // "BUDI.SANTOSO" dinormalisasi jadi "budi.santoso" → harus ditolak
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'Budi Lain',
                'username' => 'BUDI.SANTOSO',
                'password' => 'rahasia123',
            ])
            ->assertStatus(422);
    }

    public function test_username_karakter_tidak_valid_ditolak(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'Anonim',
                'username' => 'budi santoso!!',
                'password' => 'rahasia123',
            ])
            ->assertStatus(422);
    }

    public function test_password_minimal_8_karakter(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'Tono',
                'username' => 'tono',
                'password' => 'pendek1',
            ])
            ->assertStatus(422);
    }

    public function test_member_baru_dapat_login_dan_akses_laporan_keuangan(): void
    {
        $this->actingAs($this->admin(), 'sanctum')->postJson('/api/admin/users', [
            'name'     => 'Siti Aminah',
            'username' => 'siti.aminah',
            'password' => 'rahasia123',
        ])->assertCreated();

        // Login finance dengan USERNAME (bukan email) → token didapat
        $token = $this->financeLogin('siti.aminah', 'rahasia123');

        // Token finance dapat membuka endpoint laporan keuangan
        // (header per-request — withHeader() bersifat persisten & bisa bocor
        //  ke request berikutnya yang memakai actingAs admin)
        $this->getJson('/api/laporan-keuangan', ['Authorization' => "Bearer {$token}"])
            ->assertOk();
    }

    public function test_login_finance_mengembalikan_nama_untuk_sapaan(): void
    {
        $this->member();

        // Respons login membawa nama (bukan username) untuk "Selamat datang, [nama]"
        $this->postJson('/api/finance/login', [
            'username' => 'budi.santoso',
            'password' => 'rahasia123',
        ])->assertOk()
            ->assertJsonPath('nama', 'Budi Santoso')
            ->assertJsonStructure(['token', 'expires_at', 'nama']);
    }

    public function test_member_tidak_bisa_akses_endpoint_admin(): void
    {
        $member = $this->member();

        // Session member (role != admin) → 403
        $this->actingAs($member, 'sanctum')
            ->getJson('/api/admin/users')
            ->assertForbidden();

        $this->actingAs($member, 'sanctum')
            ->postJson('/api/admin/users', [
                'name'     => 'X',
                'username' => 'x',
                'password' => 'rahasia123',
            ])
            ->assertForbidden();

        // DELETE member & reset password juga admin-only (role:admin group)
        $this->actingAs($member, 'sanctum')
            ->deleteJson("/api/admin/users/{$member->id}")
            ->assertForbidden();

        $this->actingAs($member, 'sanctum')
            ->putJson("/api/admin/users/{$member->id}/password", ['password' => 'rahasia123'])
            ->assertForbidden();

        // Token finance (ability finance) dipakai ke route admin → 403
        $token = $this->financeLogin('budi.santoso', 'rahasia123');
        $this->getJson('/api/admin/users', ['Authorization' => "Bearer {$token}"])
            ->assertForbidden();
    }

    public function test_admin_tidak_bisa_menghapus_akun_sendiri(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/users/{$admin->id}")
            ->assertStatus(422);

        $this->assertNotNull(User::find($admin->id));
    }

    public function test_admin_tidak_bisa_menghapus_admin_lain(): void
    {
        $admin = $this->admin();
        $otherAdmin = User::create([
            'name'     => 'Admin Dua',
            'username' => 'admin-dua',
            'password' => Hash::make('AdminDua123!'),
            'role'     => 'admin',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/users/{$otherAdmin->id}")
            ->assertForbidden();

        $this->assertNotNull(User::find($otherAdmin->id));
    }

    public function test_admin_menghapus_member_token_dan_login_menjadi_tidak_valid(): void
    {
        $admin = $this->admin();
        $member = $this->member();

        // Member login → token aktif
        $token = $this->financeLogin('budi.santoso', 'rahasia123');
        $this->getJson('/api/laporan-keuangan', ['Authorization' => "Bearer {$token}"])
            ->assertOk();

        // Admin hapus member
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/users/{$member->id}")
            ->assertOk()
            ->assertJsonPath('message', 'Member berhasil dihapus.');

        $this->assertNull(User::find($member->id));

        // Token finance yang sudah dibuat TIDAK bisa dipakai lagi
        $this->getJson('/api/laporan-keuangan', ['Authorization' => "Bearer {$token}"])
            ->assertUnauthorized();

        // Login ulang tidak mungkin (akun sudah dihapus)
        $this->postJson('/api/finance/login', [
            'username' => 'budi.santoso',
            'password' => 'rahasia123',
        ])->assertStatus(422);
    }

    public function test_reset_password_mematikan_token_lama_dan_password_baru_berlaku(): void
    {
        $admin = $this->admin();
        $member = $this->member();

        $oldToken = $this->financeLogin('budi.santoso', 'rahasia123');

        // Admin reset password
        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/admin/users/{$member->id}/password", [
                'password' => 'passwordbaru123',
            ])
            ->assertOk()
            ->assertJsonPath('message', 'Password member berhasil direset.')
            ->assertDontSee('passwordbaru123');

        // Hash baru tersimpan
        $fresh = User::find($member->id);
        $this->assertTrue(Hash::check('passwordbaru123', $fresh->password));

        // Token lama (finance) langsung mati
        $this->getJson('/api/laporan-keuangan', ['Authorization' => "Bearer {$oldToken}"])
            ->assertUnauthorized();

        // Login dengan password baru → berhasil
        $this->financeLogin('budi.santoso', 'passwordbaru123');
    }

    public function test_password_tidak_pernah_muncul_di_listing_user(): void
    {
        $this->member();

        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/admin/users')
            ->assertOk()
            ->assertJsonMissingPath('0.password')
            ->assertDontSee('rahasia123');
    }

    public function test_admin_login_username_berhasil(): void
    {
        // Regression: admin login (session) memakai USERNAME + password —
        // email bukan lagi credential untuk jenis akun apa pun.
        $admin = $this->admin();

        // Origin dibutuhkan agar Sanctum menganggap request stateful → StartSession
        // berjalan (identik dengan request SPA asli dari localhost:5173 / admin.domain.com).
        $headers = ['Origin' => 'http://localhost:5173'];

        // Kredensial benar → 200 + role admin
        $this->postJson('/api/login', [
            'username' => $admin->username,
            'password' => 'AdminUji123!',
        ], $headers)->assertOk()->assertJsonPath('user.role', 'admin');

        // Username salah → ditolak
        $this->postJson('/api/login', [
            'username' => 'user-tidak-ada',
            'password' => 'AdminUji123!',
        ], $headers)->assertStatus(422);

        // Password salah → ditolak
        $this->postJson('/api/login', [
            'username' => $admin->username,
            'password' => 'salah1234',
        ], $headers)->assertStatus(422);

        // Email TIDAK bisa dipakai login admin
        $this->postJson('/api/login', [
            'username' => 'admin-uji@test.local',
            'password' => 'AdminUji123!',
        ], $headers)->assertStatus(422);

        // Case-insensitive: username disimpan lowercase, input "ADMIN-UJI" tetap cocok
        $this->postJson('/api/login', [
            'username' => 'ADMIN-UJI',
            'password' => 'AdminUji123!',
        ], $headers)->assertOk();
    }
}
