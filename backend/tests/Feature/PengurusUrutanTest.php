<?php

namespace Tests\Feature;

use App\Models\Pengurus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Regression test — urutan pengurus:
 * 1. Nomor urut otomatis diisi saat menambah (mulai dari 1, berurutan).
 * 2. Safeguard: tidak pernah ada nomor urut ganda — dirapikan 1..N setiap
 *    create/update/delete (mis. edit ke nomor yang sudah dipakai, hapus item).
 */
class PengurusUrutanTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        static $i = 0;
        $i++;

        return User::create([
            'name'     => 'Admin Uji',
            'username' => "admin-urutan-{$i}",
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    private function tambah(string $nama, array $extra = []): array
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        return $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'nama'     => $nama,
            'jabatan'  => 'Pelayan',
            'status'   => 'publish',
            ...$extra,
        ], $headers)->assertCreated()->json('data');
    }

    public function test_urutan_otomatis_mulai_dari_1_dan_berurutan(): void
    {
        $a = $this->tambah('Pengurus A');
        $b = $this->tambah('Pengurus B');
        $c = $this->tambah('Pengurus C');

        $this->assertSame(1, $a['urutan']);
        $this->assertSame(2, $b['urutan']);
        $this->assertSame(3, $c['urutan']);
    }

    public function test_urutan_tidak_pernah_duplikat_saat_edit_ke_nomor_yang_dipakai(): void
    {
        $a = $this->tambah('Pengurus A'); // 1
        $b = $this->tambah('Pengurus B'); // 2
        $this->tambah('Pengurus C');      // 3

        // Edit B ke urutan 1 (sudah dipakai A) → otomatis dirapikan
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/pengurus/{$b['id']}", [
            'nama'    => 'Pengurus B',
            'jabatan' => 'Pelayan',
            'status'  => 'publish',
            'urutan'  => 1,
        ], $headers)->assertOk();

        $urutan = Pengurus::orderBy('urutan')->pluck('urutan')->all();
        $this->assertSame([1, 2, 3], $urutan);
    }

    public function test_urutan_dirapikan_setelah_hapus(): void
    {
        $a = $this->tambah('Pengurus A'); // 1
        $b = $this->tambah('Pengurus B'); // 2
        $c = $this->tambah('Pengurus C'); // 3

        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];
        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/pengurus/{$a['id']}", headers: $headers)->assertOk();

        $urutan = Pengurus::orderBy('urutan')->pluck('urutan')->all();
        $this->assertSame([1, 2], $urutan);
        $this->assertSame('Pengurus B', Pengurus::where('urutan', 1)->first()->nama);
        $this->assertSame('Pengurus C', Pengurus::where('urutan', 2)->first()->nama);
    }

    public function test_reorder_mengatur_urutan_sesuai_urutan_id(): void
    {
        $a = $this->tambah('Pengurus A'); // 1
        $b = $this->tambah('Pengurus B'); // 2
        $c = $this->tambah('Pengurus C'); // 3

        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // Simulasi tombol turun: pindahkan A ke bawah (urutan id: B, C, A)
        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus/reorder', [
            'ids' => [$b['id'], $c['id'], $a['id']],
        ], $headers)->assertOk()->assertJsonPath('message', 'Urutan pengurus berhasil diubah.');

        $this->assertSame('Pengurus B', Pengurus::where('urutan', 1)->first()->nama);
        $this->assertSame('Pengurus C', Pengurus::where('urutan', 2)->first()->nama);
        $this->assertSame('Pengurus A', Pengurus::where('urutan', 3)->first()->nama);
    }

    public function test_create_dengan_posisi_dipilih_menyisip_tepat_di_posisi_tersebut(): void
    {
        $a = $this->tambah('Pengurus A'); // 1
        $b = $this->tambah('Pengurus B'); // 2
        $c = $this->tambah('Pengurus C'); // 3

        // Tambah D dengan "Posisi 2" → harus tersisip tepat di antara A dan B
        $d = $this->tambah('Pengurus D', ['urutan' => 2]);

        $this->assertSame('Pengurus A', Pengurus::where('urutan', 1)->first()->nama);
        $this->assertSame('Pengurus D', Pengurus::where('urutan', 2)->first()->nama);
        $this->assertSame('Pengurus B', Pengurus::where('urutan', 3)->first()->nama);
        $this->assertSame('Pengurus C', Pengurus::where('urutan', 4)->first()->nama);
        $this->assertSame(2, $d['urutan']);
    }

    public function test_edit_pindah_ke_posisi_yang_dipilih_akurat(): void
    {
        $a = $this->tambah('Pengurus A'); // 1
        $b = $this->tambah('Pengurus B'); // 2
        $c = $this->tambah('Pengurus C'); // 3

        // Pindahkan C (posisi 3) ke "Posisi 1" → harus jadi paling atas
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/pengurus/{$c['id']}", [
            'nama'    => 'Pengurus C',
            'jabatan' => 'Pelayan',
            'status'  => 'publish',
            'urutan'  => 1,
        ], $headers)->assertOk();

        $this->assertSame('Pengurus C', Pengurus::where('urutan', 1)->first()->nama);
        $this->assertSame('Pengurus A', Pengurus::where('urutan', 2)->first()->nama);
        $this->assertSame('Pengurus B', Pengurus::where('urutan', 3)->first()->nama);
    }

    public function test_reorder_menolak_id_yang_tidak_ada(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus/reorder', [
            'ids' => [999999],
        ], $headers)
            ->assertStatus(422)
            ->assertJsonValidationErrors('ids.0');
    }
}
