<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * Event Gereja — konten bebas di beranda (revisi klien 2026-10-28).
 * Nama model sengaja bukan "Event" agar tidak tertukar dengan facade Event Laravel.
 */
class EventGereja extends Model
{
    protected $table = 'event_gereja';

    protected $fillable = [
        'nama',
        'deskripsi',
        'cover',
        'status',
        'tampil_sampai',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'tampil_sampai' => 'date:Y-m-d',
        ];
    }

    /** Tanggal hari ini menurut WIB — aplikasi berjalan di UTC, jemaat di Indonesia. */
    public static function hariIniWib(): string
    {
        return now('Asia/Jakarta')->toDateString();
    }

    /**
     * Event yang boleh dilihat publik: publish & belum lewat tanggal tampil_sampai.
     */
    public function scopeTampilPublik(Builder $query): Builder
    {
        return $query->where('status', 'publish')
            ->where(function (Builder $q) {
                $q->whereNull('tampil_sampai')->orWhereDate('tampil_sampai', '>=', self::hariIniWib());
            });
    }

    public function tampilPublik(): bool
    {
        return $this->status === 'publish'
            && (!$this->tampil_sampai || $this->tampil_sampai->toDateString() >= self::hariIniWib());
    }

    /**
     * Accessor: path cover → URL penuh (sama seperti thumbnail Berita).
     */
    public function getCoverAttribute($value): ?string
    {
        if (!$value) return null;
        if (str_starts_with($value, 'data:') || str_starts_with($value, 'http')) {
            return $value;
        }
        return Storage::disk('public')->url($value);
    }
}
