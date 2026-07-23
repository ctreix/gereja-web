<?php

namespace App\Http\Controllers;

use App\Models\Artikel;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ArtikelController extends Controller
{
    public function index(): JsonResponse
    {
        $artikel = Artikel::orderBy('tanggal', 'desc')->get();
        return response()->json($artikel);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'penulis'   => 'nullable|string|max:255',
            'kategori'  => 'required|string|max:100',
            'thumbnail' => 'nullable|string',
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        $validated['user_id'] = auth()->id();

        $artikel = Artikel::create($validated);

        return response()->json(['message' => 'Artikel berhasil ditambahkan.', 'data' => $artikel], 201);
    }

    public function show(Artikel $artikel): JsonResponse
    {
        return response()->json($artikel);
    }

    public function update(Request $request, Artikel $artikel): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'penulis'   => 'nullable|string|max:255',
            'kategori'  => 'required|string|max:100',
            'thumbnail' => 'nullable|string',
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        $artikel->update($validated);

        return response()->json(['message' => 'Artikel berhasil diperbarui.', 'data' => $artikel]);
    }

    public function destroy(Artikel $artikel): JsonResponse
    {
        $artikel->delete();
        return response()->json(['message' => 'Artikel berhasil dihapus.']);
    }
}

