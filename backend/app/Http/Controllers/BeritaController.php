<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BeritaController extends Controller
{
    public function index(): JsonResponse
    {
        $berita = Berita::orderBy('tanggal', 'desc')->get();
        return response()->json($berita);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'kategori'  => 'required|string|max:100',
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        $validated['user_id'] = auth()->id();

        $berita = Berita::create($validated);

        return response()->json(['message' => 'Berita berhasil ditambahkan.', 'data' => $berita], 201);
    }

    public function show(Berita $berita): JsonResponse
    {
        return response()->json($berita);
    }

    public function update(Request $request, Berita $berita): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'kategori'  => 'required|string|max:100',
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        $berita->update($validated);

        return response()->json(['message' => 'Berita berhasil diperbarui.', 'data' => $berita]);
    }

    public function destroy(Berita $berita): JsonResponse
    {
        $berita->delete();
        return response()->json(['message' => 'Berita berhasil dihapus.']);
    }
}

