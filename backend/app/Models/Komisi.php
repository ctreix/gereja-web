<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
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
