<?php

namespace App\Http\Controllers;

use App\Models\GaleriAlbum;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GaleriAlbumController extends Controller
{
    public function index(): JsonResponse
    {
        $query = GaleriAlbum::with('foto')->orderBy('created_at', 'desc');

        // Public: hanya tampilkan yang published
        // Admin (via /admin prefix): tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'       => 'required|string|max:255',
            'deskripsi'   => 'nullable|string',
            'status'      => 'required|in:draft,publish',
            // Dokumentasi kegiatan: album boleh dikaitkan ke komisi ATAU bidang (bukan keduanya)
            // nullable + Laravel ConvertEmptyStringsToNull → nilai kosong otomatis jadi null.
            'komisi_id'   => ['nullable', 'integer', 'exists:komisis,id', 'prohibits:bidang_id'],
            'bidang_id'   => ['nullable', 'integer', 'exists:bidangs,id', 'prohibits:komisi_id'],
        ], [
            'komisi_id.prohibits' => 'Album hanya bisa dikaitkan ke satu tujuan (Komisi atau Bidang, bukan keduanya).',
            'bidang_id.prohibits' => 'Album hanya bisa dikaitkan ke satu tujuan (Komisi atau Bidang, bukan keduanya).',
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

        $galeriAlbum->load('foto');
        return response()->json($galeriAlbum);
    }

    public function update(Request $request, GaleriAlbum $galeriAlbum): JsonResponse
    {
        $validated = $request->validate([
            'judul'       => 'sometimes|required|string|max:255',
            'deskripsi'   => 'nullable|string',
            'status'      => 'sometimes|required|in:draft,publish',
            // Dokumentasi kegiatan: album boleh dikaitkan ke komisi ATAU bidang (bukan keduanya)
            'komisi_id'   => ['nullable', 'integer', 'exists:komisis,id', 'prohibits:bidang_id'],
            'bidang_id'   => ['nullable', 'integer', 'exists:bidangs,id', 'prohibits:komisi_id'],
        ], [
            'komisi_id.prohibits' => 'Album hanya bisa dikaitkan ke satu tujuan (Komisi atau Bidang, bukan keduanya).',
            'bidang_id.prohibits' => 'Album hanya bisa dikaitkan ke satu tujuan (Komisi atau Bidang, bukan keduanya).',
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
                // Hapus cover lama jika ada
                $oldRaw = $galeriAlbum->getRawOriginal('cover_image');
                if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                    // Jangan hapus file karena mungkin masih dipakai foto
                }
                $fotoRaw = $foto->getRawOriginal('image_path') ?: $foto->getRawOriginal('data_url');
                if ($fotoRaw) {
                    $validated['cover_image'] = $fotoRaw;
                }
            }
        }

        $galeriAlbum->update($validated);
        $galeriAlbum->load('foto');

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
        $galeriAlbum->delete();
        return response()->json(['message' => 'Album galeri berhasil dihapus.']);
    }
}

