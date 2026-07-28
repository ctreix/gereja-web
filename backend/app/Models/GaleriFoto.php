<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class GaleriFoto extends Model
{
    protected $fillable = [
        'album_id',
        'data_url',
        'image_path',
        'filename',
        'urutan',
    ];

    public function album()
    {
        return $this->belongsTo(GaleriAlbum::class, 'album_id');
    }

    /**
     * Accessor: ubah path data_url menjadi URL penuh.
     * Prioritas: gunakan image_path jika ada, baru fallback ke data_url.
     * Kompatibel dengan data legacy (base64 atau full URL).
     */
    public function getDataUrlAttribute($value): ?string
    {
        // Prioritas 1: image_path (kolom untuk file upload baru)
        $imagePath = $this->attributes['image_path'] ?? null;
        if ($imagePath) {
            return Storage::url($imagePath);
        }

        // Prioritas 2: data_url — kalau path relatif, konversi ke URL
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::url($value);
    }
}
