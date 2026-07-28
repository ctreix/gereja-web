<?php

namespace App\Http\Controllers;

use App\Models\GaleriFoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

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
        $request->validate([
            'album_id' => 'required|exists:galeri_albums,id',
            'filename' => 'nullable|string|max:255',
            'urutan'   => 'nullable|integer|min:0',
        ]);

        $data = [
            'album_id' => $request->album_id,
            'filename' => $request->filename ?? 'foto-' . time(),
            'urutan'   => $request->urutan ?? (($max = GaleriFoto::where('album_id', $request->album_id)->max('urutan')) !== null ? $max + 1 : 0),
        ];

        // Handle file upload via Laravel Storage
        if ($request->hasFile('image')) {
            $request->validate(['image' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            $path = $request->file('image')->store('galeri', 'public');
            $data['image_path'] = $path;
            $data['data_url'] = $path; // simpan path mentah, accessor akan konversi ke URL
            $data['filename'] = $request->file('image')->getClientOriginalName();
        }

        $foto = GaleriFoto::create($data);

        return response()->json(['message' => 'Foto berhasil ditambahkan.', 'data' => $foto], 201);
    }

    public function destroy(GaleriFoto $galeriFoto): JsonResponse
    {
        // Hapus file dari storage
        $rawPath = $galeriFoto->getRawOriginal('image_path') ?: $galeriFoto->getRawOriginal('data_url');
        if ($rawPath && !str_starts_with($rawPath, 'data:') && !str_starts_with($rawPath, 'http')) {
            Storage::disk('public')->delete($rawPath);
        }
        $galeriFoto->delete();
        return response()->json(['message' => 'Foto berhasil dihapus.']);
    }
}

