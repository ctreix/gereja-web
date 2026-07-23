<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GaleriAlbum extends Model
{
    protected $fillable = [
        'judul',
        'deskripsi',
        'cover_image',
        'status',
        'user_id',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function foto()
    {
        return $this->hasMany(GaleriFoto::class, 'album_id')->orderBy('urutan');
    }
}
