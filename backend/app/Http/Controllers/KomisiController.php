<?php

namespace App\Http\Controllers;

use App\Models\Komisi;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class KomisiController extends Controller
{
    public function index(): JsonResponse
    {
        $query = Komisi::orderBy('created_at', 'desc');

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
            'nama'      => 'required|string|max:255',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'border'    => 'nullable|string|max:100',
            'badge'     => 'nullable|string|max:100',
            'deskripsi' => 'nullable|string',
            'profil'    => 'nullable|string',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('komisi')],
                ImageValidation::messages('komisi', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('komisi', 'public');
        }

        $komisi = Komisi::create($validated);

        return response()->json(['message' => 'Komisi berhasil ditambahkan.', 'data' => $komisi], 201);
    }

    public function show(Komisi $komisi): JsonResponse
    {
        // Public: hanya boleh lihat yang published
        // Admin: bisa lihat draft
        if ($komisi->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Komisi tidak ditemukan.');
            }
        }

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
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle foto upload — hapus yang lama jika ada
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('komisi')],
                ImageValidation::messages('komisi', 'foto'),
            );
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
