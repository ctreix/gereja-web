<?php

namespace App\Http\Controllers;

use App\Models\GaleriAlbum;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
            'cover_image' => 'nullable|string',
            'status'      => 'required|in:draft,publish',
        ]);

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
            'cover_image' => 'nullable|string',
            'status'      => 'required|in:draft,publish',
        ]);

        $galeriAlbum->update($validated);

        return response()->json(['message' => 'Album galeri berhasil diperbarui.', 'data' => $galeriAlbum]);
    }

    public function destroy(GaleriAlbum $galeriAlbum): JsonResponse
    {
        $galeriAlbum->foto()->delete();
        $galeriAlbum->delete();
        return response()->json(['message' => 'Album galeri berhasil dihapus.']);
    }
}

