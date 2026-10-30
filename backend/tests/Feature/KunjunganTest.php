<?php

namespace Tests\Feature;

use App\Models\Berita;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Statistik pengunjung (revisi klien 2026-10-29): pencatatan oleh web publik
 * & ringkasan di Dashboard admin.
 */
class KunjunganTest extends TestCase
{
    use RefreshDatabase;

    private const UA_BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36';

    private function catat(string $path, string $ip = '10.0.0.1', string $ua = self::UA_BROWSER)
    {
        return $this->call('POST', '/api/kunjungan', [], [], [], [
            'REMOTE_ADDR'     => $ip,
            'HTTP_USER_AGENT' => $ua,
            'CONTENT_TYPE'    => 'text/plain',
        ], json_encode(['path' => $path]));
    }

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-uji',
            'password' => Hash::make('AdminUji123!'),
            'role'     => 'admin',
        ]);
    }

    public function test_kunjungan_dicatat_per_pengunjung_halaman_hari(): void
    {
        $this->catat('/')->assertNoContent();
        $this->catat('/')->assertNoContent();
        $this->catat('/berita?jenis=event')->assertNoContent();
        $this->catat('/', '10.0.0.2')->assertNoContent();

        $this->assertSame(3, DB::table('kunjungan')->count());
        $this->assertSame(1, DB::table('kunjungan')->where('path', '/')->where('hits', 2)->count());
        $this->assertSame(4, (int) DB::table('kunjungan')->sum('hits'));
        $this->assertTrue(DB::table('kunjungan')->where('path', '/berita')->exists());
        // IP asli tidak disimpan
        $this->assertFalse(DB::table('kunjungan')->where('visitor', 'like', '%10.0.0.1%')->exists());
    }

    public function test_bot_dan_path_asing_diabaikan(): void
    {
        $this->catat('/', '10.0.0.1', 'Googlebot/2.1 (+http://www.google.com/bot.html)')->assertNoContent();
        $this->catat('/wp-admin')->assertNoContent();
        $this->catat('/berita/abc')->assertNoContent();
        $this->call('POST', '/api/kunjungan', [], [], [], ['HTTP_USER_AGENT' => self::UA_BROWSER], 'bukan json')->assertNoContent();

        $this->assertSame(0, DB::table('kunjungan')->count());
    }

    public function test_statistik_admin(): void
    {
        $berita = Berita::create([
            'judul' => 'Ibadah KKR', 'kategori' => 'Event', 'isi_berita' => 'Isi',
            'tanggal' => '2026-10-11', 'status' => 'publish',
        ]);

        $this->catat('/');
        $this->catat("/berita/{$berita->id}");
        $this->catat("/berita/{$berita->id}");
        $this->catat('/', '10.0.0.2');

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung')
            ->assertOk()
            ->assertJsonPath('hari_ini', 2)
            ->assertJsonPath('bulan_ini', 2)
            ->assertJsonPath('total', 2)
            ->assertJsonPath('tayangan_bulan_ini', 4)
            ->assertJsonCount(30, 'grafik_30_hari')
            ->assertJsonPath('grafik_30_hari.29.pengunjung', 2)
            ->assertJsonPath('grafik_30_hari.29.tayangan', 4);

        $populer = collect($res->json('halaman_populer'))->keyBy('path');
        $this->assertSame('Beranda', $populer['/']['label']);
        $this->assertSame('Berita: Ibadah KKR', $populer["/berita/{$berita->id}"]['label']);
        $this->assertSame(2, $populer["/berita/{$berita->id}"]['tayangan']);
    }

    public function test_rekap_rentang_tanggal(): void
    {
        // Data lampau langsung di DB: 2 hari dalam rentang + 1 hari di luar rentang
        DB::table('kunjungan')->insert([
            ['tanggal' => '2026-10-20', 'path' => '/',       'visitor' => str_repeat('a', 64), 'hits' => 3],
            ['tanggal' => '2026-10-20', 'path' => '/berita', 'visitor' => str_repeat('a', 64), 'hits' => 1],
            ['tanggal' => '2026-10-20', 'path' => '/',       'visitor' => str_repeat('b', 64), 'hits' => 1],
            ['tanggal' => '2026-10-22', 'path' => '/',       'visitor' => str_repeat('a', 64), 'hits' => 2],
            ['tanggal' => '2026-10-25', 'path' => '/',       'visitor' => str_repeat('c', 64), 'hits' => 9],
        ]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung/rekap?dari=2026-10-20&sampai=2026-10-23')
            ->assertOk()
            ->assertJsonPath('ringkasan.pengunjung', 3)   // 2 orang tgl 20 + 1 orang tgl 22
            ->assertJsonPath('ringkasan.tayangan', 7)
            ->assertJsonPath('ringkasan.jumlah_hari', 4)
            ->assertJsonCount(4, 'per_hari')
            ->assertJsonPath('per_hari.0.pengunjung', 2)
            ->assertJsonPath('per_hari.1.pengunjung', 0)  // tgl 21 kosong tetap tampil
            ->assertJsonPath('per_hari.2.tayangan', 2)
            ->assertJsonPath('per_halaman.0.path', '/')
            ->assertJsonPath('per_halaman.0.label', 'Beranda')
            ->assertJsonPath('per_halaman.0.pengunjung', 3)
            ->assertJsonPath('per_halaman.0.tayangan', 6);

        $this->assertCount(2, $res->json('per_halaman'));
    }

    public function test_rekap_validasi_rentang(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung/rekap?dari=2026-10-23&sampai=2026-10-20')
            ->assertUnprocessable()->assertJsonValidationErrors('sampai');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung/rekap?dari=2025-01-01&sampai=2026-10-20')
            ->assertUnprocessable()->assertJsonValidationErrors('sampai');

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung/rekap?dari=kemarin&sampai=2026-10-20')
            ->assertUnprocessable()->assertJsonValidationErrors('dari');
    }

    public function test_statistik_hanya_admin(): void
    {
        $this->getJson('/api/admin/statistik-pengunjung')->assertUnauthorized();

        $member = User::create([
            'name' => 'Member', 'username' => 'member', 'password' => Hash::make('rahasia123'), 'role' => 'member',
        ]);
        $this->actingAs($member, 'sanctum')
            ->getJson('/api/admin/statistik-pengunjung')
            ->assertForbidden();
    }
}
