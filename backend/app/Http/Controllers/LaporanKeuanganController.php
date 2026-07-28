<?php

namespace App\Http\Controllers;

use App\Models\LaporanKeuangan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LaporanKeuanganController extends Controller
{
    public function index(): JsonResponse
    {
        $query = LaporanKeuangan::orderBy('created_at', 'desc');

        // Member: hanya tampilkan yang published
        // Admin: tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'             => 'required|string|max:255',
            'periode'           => 'required|string|max:100',
            'total_pemasukan'   => 'required|numeric|min:0',
            'total_pengeluaran' => 'required|numeric|min:0',
            'deskripsi'         => 'nullable|string',
            'status'            => 'required|in:draft,publish',
        ]);

        $validated['saldo'] = $validated['total_pemasukan'] - $validated['total_pengeluaran'];
        $validated['user_id'] = auth()->id();

        $laporan = LaporanKeuangan::create($validated);

        return response()->json(['message' => 'Laporan keuangan berhasil ditambahkan.', 'data' => $laporan], 201);
    }

    public function show(LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        return response()->json($laporanKeuangan);
    }

    public function update(Request $request, LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $validated = $request->validate([
            'judul'             => 'required|string|max:255',
            'periode'           => 'required|string|max:100',
            'total_pemasukan'   => 'required|numeric|min:0',
            'total_pengeluaran' => 'required|numeric|min:0',
            'deskripsi'         => 'nullable|string',
            'status'            => 'required|in:draft,publish',
        ]);

        $validated['saldo'] = $validated['total_pemasukan'] - $validated['total_pengeluaran'];
        $laporanKeuangan->update($validated);

        return response()->json(['message' => 'Laporan keuangan berhasil diperbarui.', 'data' => $laporanKeuangan]);
    }

    public function destroy(LaporanKeuangan $laporanKeuangan): JsonResponse
    {
        $laporanKeuangan->delete();
        return response()->json(['message' => 'Laporan keuangan berhasil dihapus.']);
    }
}

