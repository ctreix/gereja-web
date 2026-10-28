<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InformasiGereja extends Model
{
    protected $table = 'informasi_gereja';

    /**
     * Field yang dikelola CMS "Informasi Gereja".
     * Hanya data yang realistis berubah: kontak, lokasi, media sosial.
     */
    protected $fillable = [
        'alamat',
        'google_maps',
        'nomor_telepon',
        'email',
        'instagram',
        'facebook',
        'youtube',
        'tiktok',
        'whatsapp',
        // Saklar tampil/sembunyi per media sosial (revisi 2026-10-28)
        'tampil_instagram',
        'tampil_facebook',
        'tampil_youtube',
        'tampil_tiktok',
    ];

    protected function casts(): array
    {
        return [
            'tampil_instagram' => 'boolean',
            'tampil_facebook'  => 'boolean',
            'tampil_youtube'   => 'boolean',
            'tampil_tiktok'    => 'boolean',
        ];
    }
}
