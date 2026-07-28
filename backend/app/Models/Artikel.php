<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Artikel extends Model
{
    protected $fillable = [
        'judul',
        'penulis',
        'kategori',
        'thumbnail',
        'ringkasan',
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
     * Kompatibel dengan data legacy (base64 atau full URL).
     */
    public function getThumbnailAttribute($value): ?string
    {
        if (!$value) return null;
        // Legacy base64 atau full URL — kembalikan apa adanya
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        // Path relatif → konversi ke URL
        return Storage::disk('public')->url($value);
    }
}
