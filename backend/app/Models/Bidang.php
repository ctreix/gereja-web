<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Bidang extends Model
{
    protected $fillable = [
        'nama',
        'foto',
        'deskripsi',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'string',
        ];
    }

    /**
     * Accessor: ubah path foto menjadi URL penuh.
     */
    public function getFotoAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }

    /**
     * Album dokumentasi kegiatan yang dikaitkan ke bidang ini (many-to-many).
     */
    public function galeriAlbums()
    {
        return $this->belongsToMany(GaleriAlbum::class, 'galeri_album_bidang');
    }
}
