<?php

namespace App\Http\Controllers;

use App\Models\Pengurus;
use App\Models\Komisi;
use App\Models\Bidang;
use Illuminate\Http\JsonResponse;

class OrganisasiController extends Controller
{
    /**
     * Endpoint komprehensif untuk landing page "Tentang Kami".
     * Mengembalikan seluruh struktur organisasi dalam satu panggilan.
     */
    public function index(): JsonResponse
    {
        // Gembala Sidang
        $gembalaSidang = Pengurus::where('kategori', 'gembala_sidang')
            ->where('status', 'publish')
            ->orderBy('urutan')
            ->get();

        // Majelis
        $majelis = Pengurus::where('kategori', 'majelis')
            ->where('status', 'publish')
            ->orderBy('urutan')
            ->get();

        // Komisi — published only
        $komisi = Komisi::where('status', 'publish')
            ->orderBy('created_at', 'desc')
            ->get();

        // Bidang — published only, with anggota
        $bidang = Bidang::where('status', 'publish')
            ->with('anggota')
            ->orderBy('urutan')
            ->get();

        return response()->json([
            'gembala_sidang' => $gembalaSidang,
            'majelis'        => $majelis,
            'komisi'         => $komisi,
            'bidang'         => $bidang,
        ]);
    }
}
