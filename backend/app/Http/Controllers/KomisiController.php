<?php

namespace App\Http\Controllers;

use App\Models\Komisi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class KomisiController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Komisi::all());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama'      => 'required|string|max:255',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'border'    => 'nullable|string|max:100',
            'badge'     => 'nullable|string|max:100',
            'deskripsi' => 'nullable|string',
            'profil'    => 'nullable|string',
        ]);

        // Handle foto upload
        if ($request->hasFile('foto')) {
            $request->validate(['foto' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $validated['foto'] = $request->file('foto')->store('komisi', 'public');
        }

        $komisi = Komisi::create($validated);

        return response()->json(['message' => 'Komisi berhasil ditambahkan.', 'data' => $komisi], 201);
    }

    public function show(Komisi $komisi): JsonResponse
    {
        return response()->json($komisi);
    }

    public function update(Request $request, Komisi $komisi): JsonResponse
    {
        $validated = $request->validate([
            'nama'      => 'required|string|max:255',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'border'    => 'nullable|string|max:100',
            'badge'     => 'nullable|string|max:100',
            'deskripsi' => 'nullable|string',
            'profil'    => 'nullable|string',
        ]);

        // Handle foto upload — hapus yang lama jika ada
        if ($request->hasFile('foto')) {
            $request->validate(['foto' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $oldRaw = $komisi->getRawOriginal('foto');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['foto'] = $request->file('foto')->store('komisi', 'public');
        }

        $komisi->update($validated);

        return response()->json(['message' => 'Komisi berhasil diperbarui.', 'data' => $komisi]);
    }

    public function destroy(Komisi $komisi): JsonResponse
    {
        // Hapus file foto jika ada
        $oldRaw = $komisi->getRawOriginal('foto');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $komisi->delete();
        return response()->json(['message' => 'Komisi berhasil dihapus.']);
    }
}
