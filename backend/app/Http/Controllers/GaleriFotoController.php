<?php

namespace App\Http\Controllers;

use App\Models\GaleriAlbum;
use App\Models\GaleriFoto;
use App\Support\ImageValidation;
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

        // Handle file upload via Laravel Storage — validasi ketat
        if ($request->hasFile('image')) {
            $request->validate(
                ['image' => ImageValidation::rules('galeri_foto')],
                ImageValidation::messages('galeri_foto', 'image'),
            );
            $path = $request->file('image')->store('galeri', 'public');
            $data['image_path'] = $path;
            $data['data_url'] = $path; // simpan path mentah, accessor akan konversi ke URL
            $data['filename'] = $request->file('image')->getClientOriginalName();
        }

        $foto = GaleriFoto::create($data);

        // Auto-set cover if this is the first foto in the album
        $album = GaleriAlbum::find($request->album_id);
        if ($album && !$album->getRawOriginal('cover_image')) {
            $imagePath = $data['image_path'] ?? null;
            if ($imagePath) {
                $album->update(['cover_image' => $imagePath]);
            }
        }

        return response()->json(['message' => 'Foto berhasil ditambahkan.', 'data' => $foto], 201);
    }

    /**
     * Update foto: ganti image, ubah filename, atau ubah urutan.
     */
    public function update(Request $request, GaleriFoto $galeriFoto): JsonResponse
    {
        $data = [];

        if ($request->has('filename') && is_string($request->filename)) {
            $request->validate(['filename' => 'nullable|string|max:255']);
            $data['filename'] = $request->filename;
        }

        if ($request->has('urutan')) {
            $request->validate(['urutan' => 'nullable|integer|min:0']);
            $data['urutan'] = (int) $request->urutan;
        }

        // Handle image replacement — delete old file, store new one
        if ($request->hasFile('image')) {
            $request->validate(
                ['image' => ImageValidation::rules('galeri_foto')],
                ImageValidation::messages('galeri_foto', 'image'),
            );

            $oldPath = $galeriFoto->getRawOriginal('image_path') ?: $galeriFoto->getRawOriginal('data_url');
            if ($oldPath && !str_starts_with($oldPath, 'data:') && !str_starts_with($oldPath, 'http')) {
                Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('image')->store('galeri', 'public');
            $data['image_path'] = $path;
            $data['data_url'] = $path;
            $data['filename'] = $request->file('image')->getClientOriginalName();

            // If this foto is the album cover, update cover too
            $album = $galeriFoto->album;
            if ($album) {
                $coverRaw = $album->getRawOriginal('cover_image');
                if ($coverRaw === $oldPath) {
                    $album->update(['cover_image' => $path]);
                }
            }
        }

        $galeriFoto->update($data);
        $galeriFoto->refresh();

        return response()->json(['message' => 'Foto berhasil diperbarui.', 'data' => $galeriFoto]);
    }

    /**
     * Batch update urutan foto.
     */
    public function reorder(Request $request): JsonResponse
    {
        $request->validate([
            'items'          => 'required|array',
            'items.*.id'     => 'required|exists:galeri_fotos,id',
            'items.*.urutan' => 'required|integer|min:0',
        ]);

        $albumId = null;
        foreach ($request->items as $item) {
            GaleriFoto::where('id', $item['id'])->update(['urutan' => (int) $item['urutan']]);
            if (!$albumId) {
                $foto = GaleriFoto::find($item['id']);
                $albumId = $foto?->album_id;
            }
        }

        return response()->json(['message' => 'Urutan foto berhasil diperbarui.']);
    }

    public function destroy(GaleriFoto $galeriFoto): JsonResponse
    {
        $albumId = $galeriFoto->album_id;
        $album = $galeriFoto->album;

        // Hapus file dari storage
        $rawPath = $galeriFoto->getRawOriginal('image_path') ?: $galeriFoto->getRawOriginal('data_url');
        if ($rawPath && !str_starts_with($rawPath, 'data:') && !str_starts_with($rawPath, 'http')) {
            Storage::disk('public')->delete($rawPath);
        }

        $wasCover = false;
        if ($album) {
            $coverRaw = $album->getRawOriginal('cover_image');
            $wasCover = $coverRaw === $rawPath;
        }

        $galeriFoto->delete();

        // Jika foto ini adalah cover, auto-pilih foto pertama sebagai cover baru
        if ($wasCover && $album) {
            $firstFoto = GaleriFoto::where('album_id', $albumId)->orderBy('urutan')->first();
            if ($firstFoto) {
                $newCoverRaw = $firstFoto->getRawOriginal('image_path') ?: $firstFoto->getRawOriginal('data_url');
                $album->update(['cover_image' => $newCoverRaw]);
            } else {
                $album->update(['cover_image' => null]);
            }
        }

        return response()->json(['message' => 'Foto berhasil dihapus.']);
    }
}

