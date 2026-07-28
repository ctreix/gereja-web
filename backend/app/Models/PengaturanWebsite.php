<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class PengaturanWebsite extends Model
{
    protected $fillable = [
        'nama_gereja',
        'logo',
        'hero_image',
        'tentang_gereja',
        'alamat',
        'google_maps',
        'nomor_telepon',
        'email',
        'instagram',
        'facebook',
        'youtube',
        'whatsapp',
        'jam_ibadah_sesi1',
        'jam_ibadah_sesi2',
        'lokasi_ibadah',
        'tahun_berdiri',
        'jumlah_jemaat',
        'jumlah_komisi',
        'deskripsi_singkat',
    ];

    /**
     * Accessor: ubah path logo menjadi URL penuh.
     */
    public function getLogoAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }

    /**
     * Accessor: ubah path hero_image menjadi URL penuh.
     */
    public function getHeroImageAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }
}
