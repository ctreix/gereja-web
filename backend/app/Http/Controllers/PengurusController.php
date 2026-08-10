<?php

namespace App\Http\Controllers;

use App\Models\Pengurus;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PengurusController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Pengurus::orderBy('urutan')->orderBy('created_at', 'desc');

        // Filter by kategori (optional)
        if ($request->filled('kategori')) {
            $query->where('kategori', $request->kategori);
        }

        // Public: hanya tampilkan yang published
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            // Biodata baru: nama_panggilan (singkat) + nama_lengkap; `nama` legacy tetap diterima
            'nama'           => 'nullable|string|max:255',
            'nama_panggilan' => 'nullable|string|max:100',
            'nama_lengkap'   => 'required_without:nama|nullable|string|max:255',
            'tempat_lahir'   => 'nullable|string|max:100',
            'tanggal_lahir'  => 'nullable|date',
            'jabatan'        => 'required|string|max:255',
            'kategori'       => 'required|in:gembala_sidang,majelis,komisi',
            'komisi_id'      => 'nullable|exists:komisis,id',
            'deskripsi'      => 'nullable|string',
            'urutan'         => 'nullable|integer|min:0',
            'status'         => 'required|in:draft,publish',
        ]);

        // Normalisasi nama: nama_lengkap wajib tersimpan; `nama` legacy = nama_lengkap
        $validated['nama_lengkap'] = $validated['nama_lengkap'] ?? $validated['nama'];
        $validated['nama']         = $validated['nama_lengkap'];
        $validated['nama_panggilan'] = $validated['nama_panggilan'] ?? $validated['nama_lengkap'];

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('pengurus')],
                ImageValidation::messages('pengurus', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('pengurus', 'public');
        }

        $pengurus = Pengurus::create($validated);

        return response()->json(['message' => 'Pengurus berhasil ditambahkan.', 'data' => $pengurus], 201);
    }

    public function show(Pengurus $pengurus): JsonResponse
    {
        if ($pengurus->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Pengurus tidak ditemukan.');
            }
        }

        return response()->json($pengurus);
    }

    public function update(Request $request, Pengurus $pengurus): JsonResponse
    {
        $validated = $request->validate([
            // Biodata baru: nama_panggilan (singkat) + nama_lengkap; `nama` legacy tetap diterima
            'nama'           => 'nullable|string|max:255',
            'nama_panggilan' => 'nullable|string|max:100',
            'nama_lengkap'   => 'required_without:nama|nullable|string|max:255',
            'tempat_lahir'   => 'nullable|string|max:100',
            'tanggal_lahir'  => 'nullable|date',
            'jabatan'        => 'required|string|max:255',
            'kategori'       => 'required|in:gembala_sidang,majelis,komisi',
            'komisi_id'      => 'nullable|exists:komisis,id',
            'deskripsi'      => 'nullable|string',
            'urutan'         => 'nullable|integer|min:0',
            'status'         => 'required|in:draft,publish',
        ]);

        // Normalisasi nama: nama_lengkap wajib tersimpan; `nama` legacy = nama_lengkap
        $validated['nama_lengkap'] = $validated['nama_lengkap'] ?? $validated['nama'] ?? $pengurus->nama;
        $validated['nama']         = $validated['nama_lengkap'];
        $validated['nama_panggilan'] = $validated['nama_panggilan'] ?? $validated['nama_lengkap'];

        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('pengurus')],
                ImageValidation::messages('pengurus', 'foto'),
            );
            $oldRaw = $pengurus->getRawOriginal('foto');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['foto'] = $request->file('foto')->store('pengurus', 'public');
        }

        $pengurus->update($validated);

        return response()->json(['message' => 'Pengurus berhasil diperbarui.', 'data' => $pengurus]);
    }

    public function destroy(Pengurus $pengurus): JsonResponse
    {
        $oldRaw = $pengurus->getRawOriginal('foto');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $pengurus->delete();
        return response()->json(['message' => 'Pengurus berhasil dihapus.']);
    }
}
