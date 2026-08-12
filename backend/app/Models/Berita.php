<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Berita extends Model
{
    protected $fillable = [
        'judul',
        'kategori',
        'thumbnail',
        'isi_berita',
        'tanggal',
        'status',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Accessor: ubah path thumbnail menjadi URL penuh.
     */
    public function getThumbnailAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }
}
