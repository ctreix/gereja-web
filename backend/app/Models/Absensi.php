<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Absensi extends Model
{
    // Mengizinkan pengisian data massal demi keamanan laravel
    protected $fillable = ['user_id', 'jadwal_ibadah_id', 'waktu_hadir'];

    // Relasi: Absensi ini miliknya siapa (User/Jemaat)
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Relasi: Absensi ini untuk ibadah yang mana
    public function jadwalIbadah(): BelongsTo
    {
        return $this->belongsTo(JadwalIbadah::class, 'jadwal_ibadah_id');
    }
}