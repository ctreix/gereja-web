<?php

namespace App\Http\Controllers;

use App\Models\Komisi;
use App\Support\ImageValidation;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Storage;

class KomisiController extends Controller
{
    /** Pesan untuk nama yang sudah terpakai (lapisan API & DB). */
    const PESAN_NAMA_DUPLIKAT = 'Komisi dengan nama tersebut sudah ada. Gunakan nama yang lain.';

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
            // Nama komisi harus unik
            'nama'      => [
                'required', 'string', 'max:255',
                Rule::unique('komisis', 'nama'),
            ],
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'border'    => 'nullable|string|max:100',
            'badge'     => 'nullable|string|max:100',
            'deskripsi' => 'nullable|string',
            'profil'    => 'nullable|string',
            'status'    => 'required|in:draft,publish',
        ], [
            'nama.unique' => self::PESAN_NAMA_DUPLIKAT,
        ]);

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('komisi')],
                ImageValidation::messages('komisi', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('komisi', 'public');
        }

        try {
            $komisi = Komisi::create($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index nama di level DB
            $this->rethrowUniqueViolation($e, 'nama', self::PESAN_NAMA_DUPLIKAT);
        }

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

        // Muat jadwal pelayanan komisi (section "Jadwal Pelayanan" di halaman detail).
        // Public: hanya jadwal publish; Admin: semua termasuk draft.
        $schedules = $komisi->jadwalKomisi();
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $schedules->where('status', 'publish');
        }
        $komisi->setRelation('jadwalKomisi', $schedules->orderBy('hari')->orderBy('jam_mulai')->get());

        // Susunan pengurus komisi (section "Susunan Pengurus") — pengurus.komisi_id.
        // Public: hanya pengurus publish; Admin: semua.
        $pengurus = $komisi->pengurus();
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $pengurus->where('status', 'publish');
        }
        $komisi->setRelation('pengurus', $pengurus->orderBy('urutan')->orderBy('nama_lengkap')->get());

        // Dokumentasi kegiatan — album galeri yang dikaitkan ke komisi ini.
        // Public: hanya album publish; Admin: semua.
        $albums = $komisi->galeriAlbums();
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $albums->where('status', 'publish');
        }
        $komisi->setRelation('galeriAlbums', $albums->with('foto')->orderBy('created_at', 'desc')->get());

        return response()->json($komisi);
    }

    public function update(Request $request, Komisi $komisi): JsonResponse
    {
        $validated = $request->validate([
            // Nama komisi harus unik — kecuali komisi ini sendiri
            'nama'      => [
                'required', 'string', 'max:255',
                Rule::unique('komisis', 'nama')->ignore($komisi->id),
            ],
            'icon'      => 'nullable|string|max:50',
            'warna'     => 'nullable|string|max:100',
            'border'    => 'nullable|string|max:100',
            'badge'     => 'nullable|string|max:100',
            'deskripsi' => 'nullable|string',
            'profil'    => 'nullable|string',
            'status'    => 'required|in:draft,publish',
        ], [
            'nama.unique' => self::PESAN_NAMA_DUPLIKAT,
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

        try {
            $komisi->update($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index nama di level DB
            $this->rethrowUniqueViolation($e, 'nama', self::PESAN_NAMA_DUPLIKAT);
        }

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
