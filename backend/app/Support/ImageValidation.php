<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;

/**
 * Validasi gambar terpusat — SATU sumber aturan untuk seluruh modul admin.
 *
 * MIRROR dari `frontend/src/lib/imageSpecs.ts` agar frontend & backend
 * konsisten: format (mimes), ukuran (max), resolusi minimal (dimensions),
 * dan rasio aspek (dengan toleransi) DIPAKSA di kedua sisi.
 *
 * PENTING: jika spesifikasi diubah di sini, ubah juga di frontend imageSpecs.ts.
 */
class ImageValidation
{
    /**
     * Spesifikasi per modul.
     *
     * - mimes       : daftar ekstensi/mime yang diizinkan
     * - max_mb      : batas ukuran file (MB)
     * - min_width   : lebar minimal (px) — null = tidak divalidasi
     * - min_height  : tinggi minimal (px) — null = tidak divalidasi
     * - ratio       : rasio aspek, prefix "~" = toleransi longgar (±25%),
     *                 tanpa "~" = toleransi ketat (|delta| ≤ 0.05)
     */
    private const SPECS = [
        'berita' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 3,
            'min_width' => 900,
            'min_height' => 600,
            'ratio' => '3:2',
        ],
        'komisi' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 3,
            'min_width' => 600,
            'min_height' => 800,
            'ratio' => '3:4',
        ],
        'bidang' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 3,
            'min_width' => 600,
            'min_height' => 800,
            'ratio' => '3:4',
        ],
        'galeri_cover' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 3,
            'min_width' => 1200,
            'min_height' => 900,
            'ratio' => '4:3',
        ],
        'galeri_foto' => [
            'mimes' => ['jpeg', 'png', 'webp', 'gif'],
            'max_mb' => 5,
            'min_width' => 1200,
            'min_height' => null,
            'ratio' => null,
        ],
        'pengurus' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 2,
            'min_width' => 450,
            'min_height' => 600,
            'ratio' => '3:4',
        ],
        // Cover Event Gereja (2026-10-28): poster bisa potret/persegi/lanskap → rasio bebas
        'event' => [
            'mimes' => ['jpeg', 'png', 'webp'],
            'max_mb' => 3,
            'min_width' => 800,
            'min_height' => null,
            'ratio' => null,
        ],
    ];

    /**
     * Aturan validasi untuk field file gambar pada modul tertentu.
     */
    public static function rules(string $module): array
    {
        $spec = self::SPECS[$module] ?? self::SPECS['berita'];

        $rules = [
            'file',
            'image',
            'mimes:' . implode(',', $spec['mimes']),
            'max:' . (int) ($spec['max_mb'] * 1024), // KB
        ];

        // Dimensi minimal
        $dim = 'dimensions:';
        if ($spec['min_width'] !== null) {
            $dim .= 'min_width=' . $spec['min_width'] . ',';
        }
        if ($spec['min_height'] !== null) {
            $dim .= 'min_height=' . $spec['min_height'];
        }
        $rules[] = rtrim($dim, ',');

        // Rasio aspek dengan toleransi (mirror frontend)
        if ($spec['ratio'] !== null) {
            $rules[] = self::ratioRule($spec['ratio']);
        }

        return $rules;
    }

    /**
     * Pesan error berbahasa Indonesia untuk modul tertentu.
     * Dipakai sebagai argumen kedua `$request->validate(...)`.
     */
    public static function messages(string $module, string $field = 'image'): array
    {
        $spec = self::SPECS[$module] ?? self::SPECS['berita'];
        $formats = strtoupper(implode(' / ', $spec['mimes']));
        $maxMb = $spec['max_mb'];
        $minW = $spec['min_width'];
        $minH = $spec['min_height'];

        // Pesan resolusi — tangani kasus hanya lebar (galeri_foto) atau hanya tinggi
        if ($minW !== null && $minH !== null) {
            $resMsg = "Resolusi gambar minimal {$minW} × {$minH} px.";
        } elseif ($minW !== null) {
            $resMsg = "Resolusi gambar minimal lebar {$minW} px.";
        } elseif ($minH !== null) {
            $resMsg = "Resolusi gambar minimal tinggi {$minH} px.";
        } else {
            $resMsg = 'Resolusi gambar tidak memenuhi spesifikasi.';
        }

        return [
            "$field.image"       => 'File harus berupa gambar yang valid.',
            "$field.mimes"       => "Format gambar harus {$formats}.",
            "$field.max"         => "Ukuran file maksimal {$maxMb} MB.",
            "$field.dimensions"  => $resMsg,
        ];
    }

    /**
     * Rule rasio aspek dengan toleransi yang SAMA dengan frontend.
     */
    private static function ratioRule(string $ratio): \Closure
    {
        return function ($attribute, $value, $fail) use ($ratio) {
            if (!$value instanceof UploadedFile) {
                return;
            }

            $info = @getimagesize($value->getRealPath());
            if ($info === false || $info[0] <= 0 || $info[1] <= 0) {
                return;
            }

            [$w, $h] = [$info[0], $info[1]];
            $actual = $w / $h;

            $longgar = str_starts_with($ratio, '~');
            $clean = str_replace('~', '', $ratio);
            [$rw, $rh] = array_map('intval', explode(':', $clean));
            $expected = $rh > 0 ? $rw / $rh : 0;

            $ok = $longgar
                ? $actual >= $expected * 0.75 && $actual <= $expected * 1.25
                : abs($actual - $expected) <= 0.05;

            if (!$ok) {
                $fail("Rasio gambar {$w}:{$h} tidak sesuai spesifikasi {$ratio}.");
            }
        };
    }
}
