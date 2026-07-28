<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class GaleriAlbum extends Model
{
    protected $fillable = [
        'judul',
        'deskripsi',
        'cover_image',
        'status',
        'user_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function foto()
    {
        return $this->hasMany(GaleriFoto::class, 'album_id')->orderBy('urutan');
    }

    /**
     * Accessor: ubah path cover_image menjadi URL penuh.
     * Kompatibel dengan data legacy (base64 atau full URL).
     */
    public function getCoverImageAttribute($value): ?string
    {
        if (!$value) return null;
        // Legacy base64 atau full URL — kembalikan apa adanya
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        // Path relatif → konversi ke URL
        return Storage::url($value);
    }
}
