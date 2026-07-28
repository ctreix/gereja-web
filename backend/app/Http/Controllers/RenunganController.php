<?php

namespace App\Http\Controllers;

use App\Models\Renungan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RenunganController extends Controller
{
    public function index(): JsonResponse
    {
        $query = Renungan::orderBy('tanggal', 'desc');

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
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle gambar upload
        if ($request->hasFile('gambar')) {
            $request->validate(['gambar' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $validated['gambar'] = $request->file('gambar')->store('renungan', 'public');
        }

        $validated['user_id'] = auth()->id();

        $renungan = Renungan::create($validated);

        return response()->json(['message' => 'Renungan berhasil ditambahkan.', 'data' => $renungan], 201);
    }

    public function show(Renungan $renungan): JsonResponse
    {
        return response()->json($renungan);
    }

    public function update(Request $request, Renungan $renungan): JsonResponse
    {
        $validated = $request->validate([
            'judul'     => 'required|string|max:255',
            'ringkasan' => 'nullable|string',
            'tanggal'   => 'required|date',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle gambar upload — hapus yang lama jika ada
        if ($request->hasFile('gambar')) {
            $request->validate(['gambar' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $oldRaw = $renungan->getRawOriginal('gambar');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['gambar'] = $request->file('gambar')->store('renungan', 'public');
        }

        $renungan->update($validated);

        return response()->json(['message' => 'Renungan berhasil diperbarui.', 'data' => $renungan]);
    }

    public function destroy(Renungan $renungan): JsonResponse
    {
        // Hapus file gambar jika ada
        $oldRaw = $renungan->getRawOriginal('gambar');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $renungan->delete();
        return response()->json(['message' => 'Renungan berhasil dihapus.']);
    }
}
