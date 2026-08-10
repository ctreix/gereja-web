<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Bidang extends Model
{
    protected $fillable = [
        'nama',
        'foto',
        'ketua',
        'deskripsi',
        'icon',
        'warna',
        'urutan',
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
     * Relasi ke anggota bidang.
     */
    public function anggota()
    {
        return $this->hasMany(AnggotaBidang::class)->orderBy('urutan');
    }

    /**
     * Album dokumentasi kegiatan yang dikaitkan ke bidang ini.
     */
    public function galeriAlbums()
    {
        return $this->hasMany(GaleriAlbum::class, 'bidang_id');
    }
}
