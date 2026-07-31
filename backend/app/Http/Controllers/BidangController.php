<?php

namespace App\Http\Controllers;

use App\Models\Bidang;
use App\Models\AnggotaBidang;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BidangController extends Controller
{
    public function index(): JsonResponse
    {
        $query = Bidang::orderBy('urutan')->orderBy('created_at', 'desc');

        // Public: hanya tampilkan yang published
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama'      => 'required|string|max:255',
            'ketua'     => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'urutan'    => 'nullable|integer|min:0',
            'status'    => 'required|in:draft,publish',
        ]);

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('bidang')],
                ImageValidation::messages('bidang', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('bidang', 'public');
        }

        $bidang = Bidang::create($validated);

        return response()->json(['message' => 'Bidang berhasil ditambahkan.', 'data' => $bidang], 201);
    }

    public function show(Bidang $bidang): JsonResponse
    {
        if ($bidang->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Bidang tidak ditemukan.');
            }
        }

        // Load anggota
        $bidang->load('anggota');

        return response()->json($bidang);
    }

    public function update(Request $request, Bidang $bidang): JsonResponse
    {
        $validated = $request->validate([
            'nama'      => 'required|string|max:255',
            'ketua'     => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'urutan'    => 'nullable|integer|min:0',
            'status'    => 'required|in:draft,publish',
        ]);

        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('bidang')],
                ImageValidation::messages('bidang', 'foto'),
            );
            $oldRaw = $bidang->getRawOriginal('foto');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['foto'] = $request->file('foto')->store('bidang', 'public');
        }

        $bidang->update($validated);

        return response()->json(['message' => 'Bidang berhasil diperbarui.', 'data' => $bidang]);
    }

    public function destroy(Bidang $bidang): JsonResponse
    {
        $oldRaw = $bidang->getRawOriginal('foto');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $bidang->delete();
        return response()->json(['message' => 'Bidang berhasil dihapus.']);
    }
}
