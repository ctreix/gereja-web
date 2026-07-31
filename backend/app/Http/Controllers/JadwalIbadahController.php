<?php

namespace App\Http\Controllers;

use App\Models\JadwalIbadah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JadwalIbadahController extends Controller
{
    /**
     * Display a listing of the jadwal ibadah.
     */
    public function index(): JsonResponse
    {
        $query = JadwalIbadah::orderBy('hari', 'asc')->orderBy('jam_mulai', 'asc');

        // Public: hanya tampilkan yang published
        // Admin (via /admin prefix): tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    /**
     * Store a newly created jadwal ibadah.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            'hari'         => 'required|string',
            'jam_mulai'    => 'required',
            'pendeta'      => 'required|string|max:255',
            'lokasi'       => 'nullable|string|max:255',
            'status'       => 'nullable|in:draft,publish',
        ]);

        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
        $validated['status'] = $validated['status'] ?? 'publish';

        $jadwal = JadwalIbadah::create($validated);

        return response()->json([
            'message' => 'Jadwal ibadah berhasil ditambahkan!',
            'data'    => $jadwal,
        ], 201);
    }

    /**
     * Display the specified jadwal ibadah.
     */
    public function show(string $id): JsonResponse
    {
        $jadwal = JadwalIbadah::findOrFail($id);

        // Public: hanya boleh lihat yang published
        // Admin: bisa lihat draft
        if ($jadwal->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Jadwal tidak ditemukan.');
            }
        }

        return response()->json($jadwal);
    }

    /**
     * Update the specified jadwal ibadah.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            'hari'         => 'required|string',
            'jam_mulai'    => 'required',
            'pendeta'      => 'required|string|max:255',
            'lokasi'       => 'nullable|string|max:255',
            'status'       => 'nullable|in:draft,publish',
        ]);

        $jadwal              = JadwalIbadah::findOrFail($id);
        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
        $validated['status'] = $validated['status'] ?? $jadwal->status ?? 'publish';
        $jadwal->update($validated);

        return response()->json([
            'message' => 'Jadwal ibadah berhasil diperbarui!',
            'data'    => $jadwal,
        ]);
    }

    /**
     * Remove the specified jadwal ibadah.
     */
    public function destroy(string $id): JsonResponse
    {
        $jadwal = JadwalIbadah::findOrFail($id);
        $jadwal->delete();

        return response()->json(['message' => 'Jadwal ibadah berhasil dihapus!']);
    }
}
