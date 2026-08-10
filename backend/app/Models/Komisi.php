<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Komisi extends Model
{
    protected $fillable = [
        'nama',
        'icon',
        'foto',
        'warna',
        'border',
        'badge',
        'deskripsi',
        'profil',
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
     * Susunan pengurus komisi — pengurus dengan komisi_id = komisi ini.
     */
    public function pengurus(): HasMany
    {
        return $this->hasMany(Pengurus::class, 'komisi_id');
    }

    /**
     * Album dokumentasi kegiatan yang dikaitkan ke komisi ini.
     */
    public function galeriAlbums(): HasMany
    {
        return $this->hasMany(GaleriAlbum::class, 'komisi_id');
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
