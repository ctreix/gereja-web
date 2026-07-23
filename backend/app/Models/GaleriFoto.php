<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GaleriFoto extends Model
{
    protected $fillable = [
        'album_id',
        'data_url',
        'filename',
        'urutan',
    ];

    public function album()
    {
        return $this->belongsTo(GaleriAlbum::class, 'album_id');
    }
}
