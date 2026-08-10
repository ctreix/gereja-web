<?php

namespace App\Http\Controllers;

use App\Models\Bidang;
use App\Models\AnggotaBidang;
use App\Support\ImageValidation;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;

class BidangController extends Controller
{
    /** Pesan untuk nama yang sudah terpakai (lapisan API & DB). */
    const PESAN_NAMA_DUPLIKAT = 'Bidang dengan nama tersebut sudah ada. Gunakan nama yang lain.';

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
            // Nama bidang harus unik
            'nama'      => [
                'required', 'string', 'max:255',
                Rule::unique('bidangs', 'nama'),
            ],
            'ketua'     => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'urutan'    => 'nullable|integer|min:0',
            'status'    => 'required|in:draft,publish',
        ], [
            'nama.unique' => self::PESAN_NAMA_DUPLIKAT,
        ]);

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('bidang')],
                ImageValidation::messages('bidang', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('bidang', 'public');
        }

        try {
            $bidang = Bidang::create($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index nama di level DB
            $this->rethrowUniqueViolation($e, 'nama', self::PESAN_NAMA_DUPLIKAT);
        }

        return response()->json(['message' => 'Bidang berhasil ditambahkan.', 'data' => $bidang], 201);
    }

    public function show(Bidang $bidang): JsonResponse
    {
        if ($bidang->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Bidang tidak ditemukan.');
            }
        }

        // Load anggota (susunan pengurus bidang)
        $bidang->load('anggota');

        // Dokumentasi kegiatan — album galeri yang dikaitkan ke bidang ini.
        // Public: hanya album publish; Admin: semua.
        $albums = $bidang->galeriAlbums();
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $albums->where('status', 'publish');
        }
        $bidang->setRelation('galeriAlbums', $albums->with('foto')->orderBy('created_at', 'desc')->get());

        return response()->json($bidang);
    }

    public function update(Request $request, Bidang $bidang): JsonResponse
    {
        $validated = $request->validate([
            // Nama bidang harus unik — kecuali bidang ini sendiri
            'nama'      => [
                'required', 'string', 'max:255',
                Rule::unique('bidangs', 'nama')->ignore($bidang->id),
            ],
            'ketua'     => 'required|string|max:255',
            'deskripsi' => 'nullable|string',
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'urutan'    => 'nullable|integer|min:0',
            'status'    => 'required|in:draft,publish',
        ], [
            'nama.unique' => self::PESAN_NAMA_DUPLIKAT,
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

        try {
            $bidang->update($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index nama di level DB
            $this->rethrowUniqueViolation($e, 'nama', self::PESAN_NAMA_DUPLIKAT);
        }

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
