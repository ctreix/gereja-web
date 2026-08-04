<?php

namespace Tests\Feature;

use App\Models\Berita;
use App\Models\GaleriAlbum;
use App\Models\Pengurus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use ReflectionMethod;
use ReflectionNamedType;
use Tests\TestCase;

/**
 * Regression test — bug silent no-op pada CRUD admin (Berita/Galeri/Pengurus).
 *
 * Latar belakang: Route::apiResource() membuat param route via Str::singular()
 * (inflector Inggris): 'berita' → {beritum}, 'pengurus' → {penguru}, 'galeri' → {galeri}.
 * Jika param route tidak cocok dengan nama param method controller
 * (Berita $berita, Pengurus $pengurus, GaleriAlbum $galeriAlbum), Laravel MELEWATI
 * route model binding dan memberikan MODEL KOSONG ke controller → update()/delete()
 * no-op dengan HTTP 200 + pesan "berhasil" tanpa mengubah apa pun.
 *
 * Fix minimal di routes/api.php: ->parameters(['berita' => 'berita']) dst.
 * Test berikut menjaga agar bug class ini tidak muncul lagi.
 */
class RouteBindingCrudTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Guard statis untuk SELURUH bug class: setiap route api/admin dengan param model
     * harus cocok dengan signature method controller (nama param atau snake_case-nya).
     */
    public function test_semua_route_admin_param_model_cocok_dengan_signature_controller(): void
    {
        $failures = [];

        foreach (app('router')->getRoutes()->getRoutes() as $route) {
            if (!str_starts_with($route->uri(), 'api/admin')) {
                continue;
            }

            $controller = $route->getAction('controller') ?? '';
            if (!is_string($controller) || !str_contains($controller, '@')) {
                continue;
            }

            [$class, $method] = explode('@', $controller);
            if (!class_exists($class) || !method_exists($class, $method)) {
                continue;
            }

            $routeParams = $route->parameterNames();

            foreach ((new ReflectionMethod($class, $method))->getParameters() as $param) {
                $type = $param->getType();
                if (!$type instanceof ReflectionNamedType || $type->isBuiltin()) {
                    continue;
                }
                if (!str_starts_with($type->getName(), 'App\\Models\\')) {
                    continue;
                }

                $paramName = $param->getName();
                $snaked = Str::snake($paramName);

                if (!in_array($paramName, $routeParams, true) && !in_array($snaked, $routeParams, true)) {
                    $failures[] = sprintf(
                        '%s@%s: model param $%s tidak cocok dengan route param {%s}',
                        $class,
                        $method,
                        $paramName,
                        implode(',', $routeParams)
                    );
                }
            }
        }

        $this->assertSame([], $failures, implode(PHP_EOL, $failures));
    }

    private function admin(): User
    {
        return User::create([
            'name'     => 'Admin Uji',
            'email'    => 'admin-uji@test.local',
            'password' => 'AdminUji123!',
            'role'     => 'admin',
        ]);
    }

    public function test_crud_berita_persist_melalui_route_binding(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        // CREATE → 201 + id
        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/berita', [
            'judul'    => 'Berita Binding Uji',
            'kategori' => 'Umum',
            'tanggal'  => now()->toDateString(),
            'status'   => 'publish',
        ], $headers)->assertCreated()->json('data');
        $id = $created['id'];

        // SHOW → data ASLI (bukan model kosong [])
        $this->actingAs($admin, 'sanctum')->getJson("/api/admin/berita/{$id}", $headers)
            ->assertOk()
            ->assertJsonPath('judul', 'Berita Binding Uji');

        // UPDATE → harus PERSIST (verifikasi langsung ke DB)
        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/berita/{$id}", [
            'judul'    => 'Berita Binding Diubah',
            'kategori' => 'Ibadah',
            'tanggal'  => now()->toDateString(),
            'status'   => 'draft',
        ], $headers)->assertOk();

        $this->assertSame('Berita Binding Diubah', Berita::find($id)->judul);
        $this->assertSame('draft', Berita::find($id)->status);

        // DELETE → row BENAR-BENAR terhapus
        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/berita/{$id}", headers: $headers)->assertOk();
        $this->assertNull(Berita::find($id));
    }

    public function test_crud_galeri_persist_melalui_route_binding(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/galeri', [
            'judul'  => 'Album Binding Uji',
            'status' => 'publish',
        ], $headers)->assertCreated()->json('data');
        $id = $created['id'];

        $this->actingAs($admin, 'sanctum')->getJson("/api/admin/galeri/{$id}", $headers)
            ->assertOk()
            ->assertJsonPath('judul', 'Album Binding Uji');

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/galeri/{$id}", [
            'judul'  => 'Album Binding Diubah',
            'status' => 'draft',
        ], $headers)->assertOk();

        $this->assertSame('Album Binding Diubah', GaleriAlbum::find($id)->judul);
        $this->assertSame('draft', GaleriAlbum::find($id)->status);

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/galeri/{$id}", headers: $headers)->assertOk();
        $this->assertNull(GaleriAlbum::find($id));
    }

    public function test_crud_pengurus_persist_melalui_route_binding(): void
    {
        $admin = $this->admin();
        $headers = ['Accept' => 'application/json'];

        $created = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/pengurus', [
            'nama'     => 'Pengurus Binding Uji',
            'jabatan'  => 'Ketua Majelis',
            'kategori' => 'majelis',
            'status'   => 'publish',
        ], $headers)->assertCreated()->json('data');
        $id = $created['id'];

        $this->actingAs($admin, 'sanctum')->getJson("/api/admin/pengurus/{$id}", $headers)
            ->assertOk()
            ->assertJsonPath('nama', 'Pengurus Binding Uji');

        $this->actingAs($admin, 'sanctum')->putJson("/api/admin/pengurus/{$id}", [
            'nama'     => 'Pengurus Binding Diubah',
            'jabatan'  => 'Sekretaris',
            'kategori' => 'majelis',
            'status'   => 'draft',
        ], $headers)->assertOk();

        $this->assertSame('Pengurus Binding Diubah', Pengurus::find($id)->nama);
        $this->assertSame('draft', Pengurus::find($id)->status);

        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/pengurus/{$id}", headers: $headers)->assertOk();
        $this->assertNull(Pengurus::find($id));
    }
}
