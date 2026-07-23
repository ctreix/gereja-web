<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LaporanKeuangan extends Model
{
    protected $fillable = [
        'judul',
        'periode',
        'total_pemasukan',
        'total_pengeluaran',
        'saldo',
        'deskripsi',
        'status',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'total_pemasukan' => 'decimal:2',
            'total_pengeluaran' => 'decimal:2',
            'saldo' => 'decimal:2',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
