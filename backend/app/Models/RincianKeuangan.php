<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RincianKeuangan extends Model
{
    protected $table = 'rincian_keuangans';

    protected $fillable = [
        'laporan_id',
        'jenis',
        'kategori',
        'deskripsi',
        'jumlah',
    ];

    protected function casts(): array
    {
        return [
            'jumlah' => 'decimal:2',
        ];
    }

    public function laporan()
    {
        return $this->belongsTo(LaporanKeuangan::class, 'laporan_id');
    }
}
