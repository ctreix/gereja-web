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
        $jadwal = JadwalIbadah::all();

        return response()->json($jadwal);
    }

    /**
     * Store a newly created jadwal ibadah.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            'jenis_ibadah' => 'required|in:raya,harian',
            'hari'         => 'required|string',
            'jam_mulai'    => 'required',
            'pendeta'      => 'required|string|max:255',
            'lokasi'       => 'nullable|string|max:255',
        ]);

        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';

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

        return response()->json($jadwal);
    }

    /**
     * Update the specified jadwal ibadah.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            'jenis_ibadah' => 'required|in:raya,harian',
            'hari'         => 'required|string',
            'jam_mulai'    => 'required',
            'pendeta'      => 'required|string|max:255',
            'lokasi'       => 'nullable|string|max:255',
        ]);

        $jadwal              = JadwalIbadah::findOrFail($id);
        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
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
