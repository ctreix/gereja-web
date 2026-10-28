<?php

namespace Tests\Feature;

use App\Models\LaporanKeuangan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Lampiran PDF laporan keuangan resmi (revisi klien 2026-10-22).
 *
 * - Hanya admin yang bisa unggah/hapus; hanya PDF ≤10 MB.
 * - File di disk PRIVAT: path tidak pernah ada di respons JSON.
 * - Jemaat (token finance) bisa membuka PDF laporan publish, tidak untuk draft.
 */
class LaporanKeuanganLampiranTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'username' => 'admin-lampiran',
            'password' => Hash::make('AdminUji123!'),
            'role'     => 'admin',
        ]);
    }

    private function member(): User
    {
        return User::create([
            'name'     => 'Jemaat Uji',
            'username' => 'jemaat.uji',
            'password' => Hash::make('rahasia123'),
            'role'     => 'member',
        ]);
    }

    private function laporan(string $status = 'publish'): LaporanKeuangan
    {
        return LaporanKeuangan::create([
            'judul'             => 'Laporan Keuangan September 2026',
            'periode'           => 'September 2026',
            'bulan'             => 9,
            'tahun'             => 2026,
            'total_pemasukan'   => 67782000,
            'total_pengeluaran' => 60658642,
            'saldo'             => 7123358,
            'saldo_awal'        => 0,
            'status'            => $status,
        ]);
    }

    private function pdf(string $nama = 'Laporan September 2026.pdf'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($nama, "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF");
    }

    private function financeToken(): string
    {
        $this->member();
        return $this->postJson('/api/finance/login', [
            'username' => 'jemaat.uji',
            'password' => 'rahasia123',
        ])->assertOk()->json('token');
    }

    public function test_admin_dapat_mengunggah_pdf_dan_path_tidak_bocor(): void
    {
        $laporan = $this->laporan();

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.ada_lampiran', true)
            ->assertJsonPath('data.lampiran_nama', 'Laporan September 2026.pdf');

        $this->assertArrayNotHasKey('lampiran', $res->json('data'));
        $laporan->refresh();
        Storage::disk('local')->assertExists($laporan->lampiran);
    }

    public function test_file_bukan_pdf_ditolak(): void
    {
        $laporan = $this->laporan();

        $this->actingAs($this->admin(), 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", [
                'lampiran' => UploadedFile::fake()->createWithContent('laporan.xlsx', 'PK bukan pdf'),
            ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('lampiran');

        $this->assertFalse($laporan->fresh()->ada_lampiran);
    }

    public function test_ganti_lampiran_menghapus_file_lama(): void
    {
        $laporan = $this->laporan();
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf('lama.pdf')], ['Accept' => 'application/json'])
            ->assertOk();
        $lama = $laporan->fresh()->lampiran;

        $this->actingAs($admin, 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf('baru.pdf')], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.lampiran_nama', 'baru.pdf');

        Storage::disk('local')->assertMissing($lama);
        Storage::disk('local')->assertExists($laporan->fresh()->lampiran);
    }

    public function test_member_tidak_bisa_mengunggah(): void
    {
        $laporan = $this->laporan();

        $this->actingAs($this->member(), 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json'])
            ->assertForbidden();
    }

    public function test_jemaat_dengan_token_finance_dapat_membuka_pdf_laporan_publish(): void
    {
        $laporan = $this->laporan('publish');
        $this->actingAs($this->admin(), 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json'])
            ->assertOk();

        $token = $this->financeToken();
        $this->app['auth']->forgetGuards();

        $res = $this->withHeader('Authorization', "Bearer $token")
            ->get("/api/laporan-keuangan/{$laporan->id}/lampiran")
            ->assertOk();

        $this->assertStringContainsString('application/pdf', $res->headers->get('Content-Type'));
        $this->assertStringStartsWith('inline', $res->headers->get('Content-Disposition'));
    }

    public function test_pdf_laporan_draft_tidak_bisa_dibuka_jemaat(): void
    {
        $laporan = $this->laporan('draft');
        $this->actingAs($this->admin(), 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$laporan->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json'])
            ->assertOk();

        $token = $this->financeToken();
        $this->app['auth']->forgetGuards();

        $this->withHeader('Authorization', "Bearer $token")
            ->getJson("/api/laporan-keuangan/{$laporan->id}/lampiran")
            ->assertNotFound();
    }

    public function test_tanpa_token_tidak_bisa_membuka_pdf(): void
    {
        $laporan = $this->laporan();

        $this->getJson("/api/laporan-keuangan/{$laporan->id}/lampiran")->assertUnauthorized();
    }

    public function test_hapus_lampiran_dan_hapus_laporan_membersihkan_file(): void
    {
        $admin = $this->admin();

        $a = $this->laporan();
        $this->actingAs($admin, 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$a->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json']);
        $pathA = $a->fresh()->lampiran;
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/laporan-keuangan/{$a->id}/lampiran")
            ->assertOk()
            ->assertJsonPath('data.ada_lampiran', false);
        Storage::disk('local')->assertMissing($pathA);

        $this->actingAs($admin, 'sanctum')
            ->post("/api/admin/laporan-keuangan/{$a->id}/lampiran", ['lampiran' => $this->pdf()], ['Accept' => 'application/json']);
        $pathB = $a->fresh()->lampiran;
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/laporan-keuangan/{$a->id}")
            ->assertOk();
        Storage::disk('local')->assertMissing($pathB);
    }
}
