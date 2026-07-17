<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Keuangan extends Model
{
    protected $table = 'keuangans';

    protected $fillable = [
        'user_id',
        'jenis',
        'nominal',
        'keterangan',
        'tanggal_transaksi'
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}