<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Support\Facades\Storage;

class GaleriAlbum extends Model
{
    protected $fillable = [
        'judul',
        'deskripsi',
        'cover_image',
        'status',
        'user_id',
        // Lokasi tampil — checkbox admin: Beranda (termasuk Halaman Galeri)
        'tampil_beranda',
    ];

    protected $appends = ['image_url'];

    protected $casts = [
        // Lokasi tampil — dikirim sebagai boolean asli di JSON (bukan 1/0)
        'tampil_beranda' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function foto()
    {
        return $this->hasMany(GaleriFoto::class, 'album_id')->orderBy('urutan');
    }

    /**
     * Komisi yang dikaitkan ke album ini (many-to-many via pivot).
     */
    public function komisis(): BelongsToMany
    {
        return $this->belongsToMany(Komisi::class, 'galeri_album_komisi');
    }

    /**
     * Bidang yang dikaitkan ke album ini (many-to-many via pivot).
     */
    public function bidangs(): BelongsToMany
    {
        return $this->belongsToMany(Bidang::class, 'galeri_album_bidang');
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
