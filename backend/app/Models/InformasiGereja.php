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
        'whatsapp',
    ];
}
