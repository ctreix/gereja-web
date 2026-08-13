<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Komisi extends Model
{
    protected $fillable = [
        'nama',
        'foto',
        'warna',
        'border',
        'badge',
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
     * Jadwal kegiatan rutin komisi ini (tabel jadwal_komisi).
     */
    public function jadwalKomisi(): HasMany
    {
        return $this->hasMany(JadwalKomisi::class, 'komisi_id');
    }

    /**
     * Album dokumentasi kegiatan yang dikaitkan ke komisi ini (many-to-many).
     */
    public function galeriAlbums()
    {
        return $this->belongsToMany(GaleriAlbum::class, 'galeri_album_komisi');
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
}
