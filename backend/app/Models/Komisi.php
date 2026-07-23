<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Komisi extends Model
{
    protected $fillable = [
        'nama',
        'icon',
        'warna',
        'border',
        'badge',
        'deskripsi',
        'profil',
    ];
}
