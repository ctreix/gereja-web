<?php

namespace App\Http\Controllers;

use Illuminate\Database\QueryException;
use Illuminate\Validation\ValidationException;

abstract class Controller
{
    /** Pesan bila format jam tidak valid (bukan HH:MM). */
    const PESAN_JAM_FORMAT = 'Format jam mulai tidak valid. Gunakan format HH:MM, misalnya 08:00.';

    /**
     * Normalisasi input jam ke format H:i (mis. "8:00" → "08:00", "08:00:00" → "08:00").
     *
     * Dipakai sebelum validasi & penyimpanan agar perbandingan Rule::unique
     * (hari + jam_mulai) konsisten dengan nilai yang tersimpan di kolom TIME
     * dan unique index database — input "8:00" tidak bisa lolos hanya karena
     * bentuk stringnya berbeda dari "08:00" yang sudah tersimpan.
     */
    protected function normalizeJam(string $value): string
    {
        $value = trim($value);

        // Terima: H:MM, HH:MM, H:MM:SS, HH:MM:SS → ubah ke HH:MM
        if (preg_match('/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/', $value, $m)) {
            return sprintf('%02d:%02d', (int) $m[1], (int) $m[2]);
        }

        return $value;
    }

    /**
     * Safety net race condition untuk constraint unik di level database.
     *
     * Dua request bersamaan bisa sama-sama lolos Rule::unique; saat keduanya
     * menyentuh unique index, satu mendapat QueryException (SQLSTATE 23000 /
     * errno 1062). Alihkan menjadi 422 dengan pesan yang jelas — identik dengan
     * pesan validasi normal — bukan 500.
     */
    protected function rethrowUniqueViolation(QueryException $e, string $field, string $message): never
    {
        // MySQL: SQLSTATE 23000 + errno 1062 (ER_DUP_ENTRY — persis unique).
        // SQLite (test): errno 19 bersifat GENERIK (NOT NULL/FK/CHECK ikut 19),
        // jadi dipersempit dengan memeriksa pesan 'UNIQUE' agar pelanggaran lain
        // tidak salah diberi pesan "sudah digunakan".
        $errno = (int) ($e->errorInfo[1] ?? 0);
        $isUniqueViolation = (string) $e->getCode() === '23000'
            && ($errno === 1062 || ($errno === 19 && str_contains($e->getMessage(), 'UNIQUE')));

        if ($isUniqueViolation) {
            throw ValidationException::withMessages([
                $field => $message,
            ]);
        }

        throw $e;
    }
}
