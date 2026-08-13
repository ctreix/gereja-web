<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class Pengurus extends Model
{
    protected $table = 'pengurus';

    protected $fillable = [
        // Legacy: nama lama (kompatibilitas API) — selalu diisi otomatis = nama_lengkap
        'nama',
        // Biodata baru (refinement Tentang Kami)
        'nama_panggilan',
        'nama_lengkap',
        'tempat_lahir',
        'tanggal_lahir',
        'foto',
        'jabatan',
        'deskripsi',
        'urutan',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'string',
            'tanggal_lahir' => 'date:Y-m-d',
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
