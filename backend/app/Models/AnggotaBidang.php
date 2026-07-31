<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class AnggotaBidang extends Model
{
    protected $table = 'anggota_bidangs';

    protected $fillable = [
        'bidang_id',
        'nama',
        'foto',
        'jabatan',
        'urutan',
    ];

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
     * Relasi ke bidang.
     */
    public function bidang()
    {
        return $this->belongsTo(Bidang::class);
    }
}
