<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BeritaController extends Controller
{
    public function index(): JsonResponse
    {
        $query = Berita::orderBy('tanggal', 'desc');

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
            'judul'     => 'required|string|max:255',
            'kategori'  => 'required|string|max:100',
            'isi_berita' => 'nullable|string',
            'tanggal'    => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle thumbnail upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('thumbnail')) {
            $request->validate(
                ['thumbnail' => ImageValidation::rules('berita')],
                ImageValidation::messages('berita', 'thumbnail'),
            );
            $validated['thumbnail'] = $request->file('thumbnail')->store('berita', 'public');
        }

        $validated['user_id'] = auth()->id();

        $berita = Berita::create($validated);

        return response()->json(['message' => 'Berita berhasil ditambahkan.', 'data' => $berita], 201);
    }

    public function show(Berita $berita): JsonResponse
    {
        // Public: hanya boleh lihat yang published
        // Admin: bisa lihat draft
        if ($berita->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Berita tidak ditemukan.');
            }
        }

        return response()->json($berita);
    }

    public function update(Request $request, Berita $berita): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'kategori'  => 'required|string|max:100',
            'isi_berita' => 'nullable|string',
            'tanggal'    => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle thumbnail upload — hapus yang lama jika ada
        if ($request->hasFile('thumbnail')) {
            $request->validate(
                ['thumbnail' => ImageValidation::rules('berita')],
                ImageValidation::messages('berita', 'thumbnail'),
            );
            $oldRaw = $berita->getRawOriginal('thumbnail');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['thumbnail'] = $request->file('thumbnail')->store('berita', 'public');
        }

        $berita->update($validated);

        return response()->json(['message' => 'Berita berhasil diperbarui.', 'data' => $berita]);
    }

    public function destroy(Berita $berita): JsonResponse
    {
        // Hapus file thumbnail jika ada
        $oldRaw = $berita->getRawOriginal('thumbnail');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $berita->delete();
        return response()->json(['message' => 'Berita berhasil dihapus.']);
    }
}

