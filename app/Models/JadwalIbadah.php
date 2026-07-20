<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JadwalIbadah extends Model
{
    protected $table = 'jadwal_ibadah';

    protected $fillable = [
        'nama_ibadah',
        'jenis_ibadah',
        'hari',
        'jam_mulai',
        'pendeta',
        'lokasi',
    ];

    public function absensis()
    {
        return $this->hasMany(Absensi::class, 'jadwal_ibadah_id');
    }
}