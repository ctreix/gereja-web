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
        // Dokumentasi kegiatan — album dapat dikaitkan ke komisi ATAU bidang
        'komisi_id',
        'bidang_id',
    ];

    protected $appends = ['image_url'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function foto()
    {
        return $this->hasMany(GaleriFoto::class, 'album_id')->orderBy('urutan');
    }

    public function komisi()
    {
        return $this->belongsTo(Komisi::class, 'komisi_id');
    }

    public function bidang()
    {
        return $this->belongsTo(Bidang::class, 'bidang_id');
    }

    /**
     * Resolve URL gambar dari path.
     */
    private function resolveImageUrl(?string $path): ?string
    {
        if (!$path) return null;
        if (str_starts_with($path, 'data:') || str_starts_with($path, 'http')) {
            return $path;
        }
        return Storage::disk('public')->url($path);
    }

    /**
     * Accessor: cover_image — URL cover album penuh.
     */
    public function getCoverImageAttribute($value): ?string
    {
        return $this->resolveImageUrl($value);
    }

    /**
     * Accessor: image_url — alias dari cover_image.
     */
    public function getImageUrlAttribute(): ?string
    {
        return $this->cover_image;
    }
}
