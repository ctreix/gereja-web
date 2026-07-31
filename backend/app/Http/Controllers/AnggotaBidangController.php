<?php

namespace App\Http\Controllers;

use App\Models\AnggotaBidang;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AnggotaBidangController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AnggotaBidang::orderBy('urutan');

        if ($request->filled('bidang_id')) {
            $query->where('bidang_id', $request->bidang_id);
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'bidang_id' => 'required|exists:bidangs,id',
            'nama'      => 'required|string|max:255',
            'jabatan'   => 'nullable|string|max:255',
            'urutan'    => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('anggota_bidang')],
                ImageValidation::messages('anggota_bidang', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('anggota-bidang', 'public');
        }

        $anggota = AnggotaBidang::create($validated);

        return response()->json(['message' => 'Anggota berhasil ditambahkan.', 'data' => $anggota], 201);
    }

    public function update(Request $request, AnggotaBidang $anggotaBidang): JsonResponse
    {
        $validated = $request->validate([
            'nama'    => 'required|string|max:255',
            'jabatan' => 'nullable|string|max:255',
            'urutan'  => 'nullable|integer|min:0',
        ]);

        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('anggota_bidang')],
                ImageValidation::messages('anggota_bidang', 'foto'),
            );
            $oldRaw = $anggotaBidang->getRawOriginal('foto');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['foto'] = $request->file('foto')->store('anggota-bidang', 'public');
        }

        $anggotaBidang->update($validated);

        return response()->json(['message' => 'Anggota berhasil diperbarui.', 'data' => $anggotaBidang]);
    }

    public function destroy(AnggotaBidang $anggotaBidang): JsonResponse
    {
        $oldRaw = $anggotaBidang->getRawOriginal('foto');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $anggotaBidang->delete();
        return response()->json(['message' => 'Anggota berhasil dihapus.']);
    }
}
