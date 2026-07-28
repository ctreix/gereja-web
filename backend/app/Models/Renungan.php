<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Renungan extends Model
{
    protected $fillable = [
        'judul',
        'ringkasan',
        'gambar',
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
     * Accessor: ubah path gambar menjadi URL penuh.
     */
    public function getGambarAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }
}
