<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LaporanKeuangan extends Model
{
    protected $fillable = [
        'judul',
        'periode',
        'bulan',
        'tahun',
        'total_pemasukan',
        'total_pengeluaran',
        'saldo',
        'saldo_awal',
        'deskripsi',
        'status',
        'user_id',
    ];

    /**
     * Path lampiran PDF di disk privat tidak pernah dikirim ke klien —
     * klien hanya tahu ada/tidaknya lampiran + nama file aslinya.
     */
    protected $hidden = ['lampiran'];

    protected $appends = ['ada_lampiran'];

    public function getAdaLampiranAttribute(): bool
    {
        return !empty($this->attributes['lampiran'] ?? null);
    }

    protected function casts(): array
    {
        return [
            'bulan'            => 'integer',
            'tahun'            => 'integer',
            'total_pemasukan'  => 'decimal:2',
            'total_pengeluaran' => 'decimal:2',
            'saldo'            => 'decimal:2',
            'saldo_awal'       => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function rincian()
    {
        return $this->hasMany(RincianKeuangan::class, 'laporan_id');
    }

    /**
     * Ambil rincian pemasukan saja.
     */
    public function rincianPemasukan()
    {
        return $this->rincian()->where('jenis', 'pemasukan');
    }

    /**
     * Ambil rincian pengeluaran saja.
     */
    public function rincianPengeluaran()
    {
        return $this->rincian()->where('jenis', 'pengeluaran');
    }
}
