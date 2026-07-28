<?php

namespace App\Http\Controllers;

use App\Models\GaleriAlbum;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class GaleriAlbumController extends Controller
{
    public function index(): JsonResponse
    {
        $albums = GaleriAlbum::with('foto')->orderBy('created_at', 'desc')->get();
        return response()->json($albums);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'       => 'required|string|max:255',
            'deskripsi'   => 'nullable|string',
            'status'      => 'required|in:draft,publish',
        ]);

        // Handle cover_image upload via Laravel Storage
        if ($request->hasFile('cover_image')) {
            $request->validate(['cover_image' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $path = $request->file('cover_image')->store('gallery', 'public');
            $validated['cover_image'] = $path;
        }

        $validated['user_id'] = auth()->id();

        $album = GaleriAlbum::create($validated);

        return response()->json(['message' => 'Album galeri berhasil ditambahkan.', 'data' => $album], 201);
    }

    public function show(GaleriAlbum $galeriAlbum): JsonResponse
    {
        $galeriAlbum->load('foto');
        return response()->json($galeriAlbum);
    }

    public function update(Request $request, GaleriAlbum $galeriAlbum): JsonResponse
    {
        $validated = $request->validate([
            'judul'       => 'required|string|max:255',
            'deskripsi'   => 'nullable|string',
            'status'      => 'required|in:draft,publish',
        ]);

        // Handle cover_image: upload baru hapus yang lama
        if ($request->hasFile('cover_image')) {
            $request->validate(['cover_image' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            // Hapus file lama jika ada
            $oldRaw = $galeriAlbum->getRawOriginal('cover_image');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $path = $request->file('cover_image')->store('gallery', 'public');
            $validated['cover_image'] = $path;
        }

        $galeriAlbum->update($validated);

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

