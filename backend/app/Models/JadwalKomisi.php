<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JadwalKomisi extends Model
{
    protected $table = 'jadwal_komisi';

    protected $fillable = [
        'komisi_id',
        'nama_kegiatan',
        'hari',
        'jam_mulai',
        'lokasi',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'status' => 'string',
        ];
    }

    public function komisi(): BelongsTo
    {
        return $this->belongsTo(Komisi::class, 'komisi_id');
    }
}
