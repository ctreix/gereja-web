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

    protected $appends = ['image_url'];

    public function album()
    {
        return $this->belongsTo(GaleriAlbum::class, 'album_id');
    }

    /**
     * Resolve URL gambar dari image_path atau data_url legacy.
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
     * Accessor: data_url — untuk backward compatibility frontend.
     * Prioritas: image_path, fallback ke data_url column.
     */
    public function getDataUrlAttribute($value): ?string
    {
        $imagePath = $this->attributes['image_path'] ?? null;
        if ($imagePath) {
            return Storage::disk('public')->url($imagePath);
        }
        return $this->resolveImageUrl($value);
    }

    /**
     * Accessor: image_url — alias dari data_url.
     * Digunakan frontend yang menginginkan field bernama 'image_url'.
     */
    public function getImageUrlAttribute(): ?string
    {
        return $this->data_url;
    }
}
