<?php

namespace App\Http\Controllers;

use App\Models\GaleriAlbum;
use App\Models\GaleriFoto;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GaleriAlbumController extends Controller
{
    /**
     * Normalisasi input komisi_ids/bidang_ids — menerima JSON string (FormData)
     * maupun array (JSON body) lalu mengembalikan array id integer.
     */
    private function decodeIds(mixed $value): array
    {
        if (is_array($value)) {
            return array_values(array_filter(array_map('intval', $value), fn ($v) => $v > 0));
        }
        if (is_string($value) && $value !== '') {
            $decoded = json_decode($value, true);
            return is_array($decoded) ? $decoded : [];
        }
        return [];
    }

    /**
     * Dekode + validasi komisi_ids/bidang_ids dari request.
     *
     * Return [komisi_ids, bidang_ids] — berisi null bila field TIDAK dikirim
     * (mis. PUT sebagian seperti toggle status / ganti cover), sehingga
     * caller tidak mengubah pivot yang sudah ada.
     */
    private function validateKaitan(Request $request): array
    {
        $hasKomisi = $request->has('komisi_ids');
        $hasBidang = $request->has('bidang_ids');

        $komisiIds = $hasKomisi ? $this->decodeIds($request->input('komisi_ids')) : null;
        $bidangIds = $hasBidang ? $this->decodeIds($request->input('bidang_ids')) : null;

        $rules = [];
        $messages = [];
        if ($hasKomisi) {
            $rules['komisi_ids']   = ['array'];
            $rules['komisi_ids.*'] = ['integer', 'exists:komisis,id'];
            $messages['komisi_ids.*.exists'] = 'Salah satu komisi yang dipilih tidak valid.';
        }
        if ($hasBidang) {
            $rules['bidang_ids']   = ['array'];
            $rules['bidang_ids.*'] = ['integer', 'exists:bidangs,id'];
            $messages['bidang_ids.*.exists'] = 'Salah satu bidang yang dipilih tidak valid.';
        }

        if ($rules) {
            $request->merge([
                'komisi_ids' => $komisiIds ?? [],
                'bidang_ids' => $bidangIds ?? [],
            ]);
            $request->validate($rules, $messages);
        }

        return [$komisiIds, $bidangIds];
    }

    public function index(Request $request): JsonResponse
    {
        $query = GaleriAlbum::with('foto', 'komisis:id,nama', 'bidangs:id,nama')->orderBy('created_at', 'desc');

        // Public: hanya tampilkan yang published
        // Admin (via /admin prefix): tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');

            // Checkbox "Beranda" di panel admin — album tampil di Beranda DAN
            // Halaman Galeri. ?lokasi=beranda|galeri sama-sama difilter ini.
            $lokasi = $request->query('lokasi');
            if ($lokasi === 'beranda' || $lokasi === 'galeri') {
                $query->where('tampil_beranda', true);
            }
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        [$komisiIds, $bidangIds] = $this->validateKaitan($request);

        $validated = $request->validate([
            'judul'          => 'required|string|max:255',
            'deskripsi'      => 'nullable|string',
            'status'         => 'required|in:draft,publish',
            'tampil_beranda' => 'sometimes|boolean',
        ]);

        // Handle cover_image upload via Laravel Storage — validasi ketat
        if ($request->hasFile('cover_image')) {
            $request->validate(
                ['cover_image' => ImageValidation::rules('galeri_cover')],
                ImageValidation::messages('galeri_cover', 'cover_image'),
            );
            $path = $request->file('cover_image')->store('galeri', 'public');
            $validated['cover_image'] = $path;
        }

        $validated['user_id'] = auth()->id();

        $album = GaleriAlbum::create($validated);
        if ($komisiIds !== null) {
            $album->komisis()->sync($komisiIds);
        }
        if ($bidangIds !== null) {
            $album->bidangs()->sync($bidangIds);
        }
        $album->load('komisis:id,nama', 'bidangs:id,nama');

        return response()->json(['message' => 'Album galeri berhasil ditambahkan.', 'data' => $album], 201);
    }

    public function show(GaleriAlbum $galeriAlbum): JsonResponse
    {
        // Public: cek status published
        // Admin: bisa lihat draft sekalipun
        if ($galeriAlbum->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Album tidak ditemukan.');
            }
        }

        $galeriAlbum->load('foto', 'komisis:id,nama', 'bidangs:id,nama');
        return response()->json($galeriAlbum);
    }

    public function update(Request $request, GaleriAlbum $galeriAlbum): JsonResponse
    {
        [$komisiIds, $bidangIds] = $this->validateKaitan($request);

        $validated = $request->validate([
            'judul'          => 'sometimes|required|string|max:255',
            'deskripsi'      => 'nullable|string',
            'status'         => 'sometimes|required|in:draft,publish',
            'tampil_beranda' => 'sometimes|boolean',
        ]);

        // Handle cover_image: upload baru, hapus yang lama
        if ($request->hasFile('cover_image')) {
            $request->validate(
                ['cover_image' => ImageValidation::rules('galeri_cover')],
                ImageValidation::messages('galeri_cover', 'cover_image'),
            );
            $oldRaw = $galeriAlbum->getRawOriginal('cover_image');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $path = $request->file('cover_image')->store('galeri', 'public');
            $validated['cover_image'] = $path;
        }

        // Handle set cover from existing foto in album
        if ($request->has('cover_from_foto_id')) {
            $request->validate(['cover_from_foto_id' => 'required|exists:galeri_fotos,id']);
            $foto = GaleriFoto::find($request->cover_from_foto_id);
            if ($foto && $foto->album_id === $galeriAlbum->id) {
                $fotoRaw = $foto->getRawOriginal('image_path') ?: $foto->getRawOriginal('data_url');
                if ($fotoRaw) {
                    $validated['cover_image'] = $fotoRaw;
                }
            }
        }

        $galeriAlbum->update($validated);
        if ($komisiIds !== null) {
            $galeriAlbum->komisis()->sync($komisiIds);
        }
        if ($bidangIds !== null) {
            $galeriAlbum->bidangs()->sync($bidangIds);
        }
        $galeriAlbum->load('foto', 'komisis:id,nama', 'bidangs:id,nama');

        return response()->json(['message' => 'Album galeri berhasil diperbarui.', 'data' => $galeriAlbum]);
    }

    public function destroy(GaleriAlbum $galeriAlbum): JsonResponse
    {
        // Hapus cover_image
        $oldRaw = $galeriAlbum->getRawOriginal('cover_image');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }
        // Hapus semua file foto dalam album
        foreach ($galeriAlbum->foto as $foto) {
            $fotoRaw = $foto->getRawOriginal('image_path') ?: $foto->getRawOriginal('data_url');
            if ($fotoRaw && !str_starts_with($fotoRaw, 'data:') && !str_starts_with($fotoRaw, 'http')) {
                Storage::disk('public')->delete($fotoRaw);
            }
        }
        $galeriAlbum->foto()->delete();
        // Pivot ikut terhapus otomatis (cascadeOnDelete)
        $galeriAlbum->delete();
        return response()->json(['message' => 'Album galeri berhasil dihapus.']);
    }
}
