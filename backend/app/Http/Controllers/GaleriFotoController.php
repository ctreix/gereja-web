<?php

namespace App\Http\Controllers;

use App\Models\GaleriFoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GaleriFotoController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = GaleriFoto::query();
        if ($request->album_id) {
            $query->where('album_id', $request->album_id);
        }
        return response()->json($query->orderBy('urutan')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'album_id' => 'required|exists:galeri_albums,id',
            'data_url' => 'nullable|string',
            'filename' => 'nullable|string|max:255',
            'urutan'   => 'nullable|integer|min:0',
        ]);

        if (!isset($validated['urutan'])) {
            $max = GaleriFoto::where('album_id', $validated['album_id'])->max('urutan');
            $validated['urutan'] = ($max ?? -1) + 1;
        }

        $foto = GaleriFoto::create($validated);

        return response()->json(['message' => 'Foto berhasil ditambahkan.', 'data' => $foto], 201);
    }

    public function destroy(GaleriFoto $galeriFoto): JsonResponse
    {
        $galeriFoto->delete();
        return response()->json(['message' => 'Foto berhasil dihapus.']);
    }
}

