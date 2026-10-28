<?php

namespace App\Http\Controllers;

use App\Models\InformasiGereja;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InformasiGerejaController extends Controller
{
    /**
     * Public: ambil data informasi gereja (single row).
     */
    public function show(): JsonResponse
    {
        $informasi = InformasiGereja::first();
        if (!$informasi) {
            $informasi = InformasiGereja::create([]);
        }
        return response()->json($informasi);
    }

    /**
     * Admin: update data informasi gereja.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'alamat'        => 'nullable|string|max:500',
            'google_maps'   => 'nullable|string|max:500',
            'nomor_telepon' => 'nullable|string|max:50',
            'email'         => 'nullable|email|max:255',
            'instagram'     => 'nullable|string|max:255',
            'facebook'      => 'nullable|string|max:255',
            'youtube'       => 'nullable|string|max:255',
            'tiktok'        => 'nullable|string|max:255',
            'whatsapp'      => 'nullable|string|max:255',
            // Saklar tampil/sembunyi media sosial (revisi 2026-10-28)
            'tampil_instagram' => 'sometimes|boolean',
            'tampil_facebook'  => 'sometimes|boolean',
            'tampil_youtube'   => 'sometimes|boolean',
            'tampil_tiktok'    => 'sometimes|boolean',
        ]);

        $informasi = InformasiGereja::first();

        if (!$informasi) {
            $informasi = InformasiGereja::create($validated);
        } else {
            $informasi->update($validated);
        }

        return response()->json(['message' => 'Informasi gereja berhasil diperbarui.', 'data' => $informasi]);
    }
}
