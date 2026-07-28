<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class JadwalIbadah extends Model
{
    protected $table = 'jadwal_ibadah';

    protected $fillable = [
        'nama_ibadah',
        'hari',
        'jam_mulai',
        'pendeta',
        'lokasi',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'string',
        ];
    }

    public function absensis()
    {
        return $this->hasMany(Absensi::class, 'jadwal_ibadah_id');
    }
}