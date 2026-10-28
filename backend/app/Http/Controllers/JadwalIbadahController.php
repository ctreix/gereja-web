<?php

namespace App\Http\Controllers;

use App\Models\JadwalIbadah;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JadwalIbadahController extends Controller
{
    /** Pesan untuk kombinasi hari+jam yang sudah terpakai (lapisan API & DB). */
    const PESAN_HARI_JAM_DUPLIKAT = 'Sudah ada jadwal ibadah pada hari dan jam tersebut. Pilih hari atau jam lain.';

    /**
     * Display a listing of the jadwal ibadah.
     */
    public function index(): JsonResponse
    {
        $query = JadwalIbadah::orderBy('hari', 'asc')->orderBy('jam_mulai', 'asc');

        // Public: hanya tampilkan yang published
        // Admin (via /admin prefix): tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    /**
     * Store a newly created jadwal ibadah.
     */
    public function store(Request $request): JsonResponse
    {
        // Normalisasi jam terlebih dahulu agar perbandingan unique & nilai tersimpan konsisten (HH:MM).
        // Nilai ternormalisasi ditulis kembali ke request agar validasi date_format:H:i
        // memeriksa nilai yang benar-benar akan disimpan (bukan input mentah seperti "8:00").
        $jamMulai = $this->normalizeJam((string) $request->input('jam_mulai', ''));
        $request->merge(['jam_mulai' => $jamMulai]);

        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            // Kombinasi hari + jam_mulai harus unik (satu ibadah per hari+jam)
            'hari'         => [
                'required', 'string',
                Rule::unique('jadwal_ibadah', 'hari')->where('jam_mulai', $jamMulai),
            ],
            'jam_mulai'    => ['required', 'date_format:H:i'],
            'pendeta'      => 'nullable|string|max:255', // opsional (revisi klien 2026-10-28)
            'lokasi'       => 'nullable|string|max:255',
            'status'       => 'nullable|in:draft,publish',
        ], [
            'hari.unique'          => self::PESAN_HARI_JAM_DUPLIKAT,
            'jam_mulai.date_format' => self::PESAN_JAM_FORMAT,
        ]);

        $validated['lokasi']    = $validated['lokasi'] ?? 'Main Hall Gereja';
        // Kolom pendeta NOT NULL di DB → kosong disimpan sebagai '' (tanpa migrasi)
        $validated['pendeta'] = trim((string) ($validated['pendeta'] ?? ''));
        $validated['status']    = $validated['status'] ?? 'publish';

        try {
            $jadwal = JadwalIbadah::create($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index (hari, jam_mulai) di level DB
            $this->rethrowUniqueViolation($e, 'hari', self::PESAN_HARI_JAM_DUPLIKAT);
        }

        return response()->json([
            'message' => 'Jadwal ibadah berhasil ditambahkan!',
            'data'    => $jadwal,
        ], 201);
    }

    /**
     * Display the specified jadwal ibadah.
     */
    public function show(string $id): JsonResponse
    {
        $jadwal = JadwalIbadah::findOrFail($id);

        // Public: hanya boleh lihat yang published
        // Admin: bisa lihat draft
        if ($jadwal->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Jadwal tidak ditemukan.');
            }
        }

        return response()->json($jadwal);
    }

    /**
     * Update the specified jadwal ibadah.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        // Normalisasi jam terlebih dahulu agar perbandingan unique & nilai tersimpan konsisten (HH:MM).
        // Nilai ternormalisasi ditulis kembali ke request agar validasi date_format:H:i
        // memeriksa nilai yang benar-benar akan disimpan (bukan input mentah seperti "8:00").
        $jamMulai = $this->normalizeJam((string) $request->input('jam_mulai', ''));
        $request->merge(['jam_mulai' => $jamMulai]);

        $validated = $request->validate([
            'nama_ibadah'  => 'required|string|max:255',
            // Kombinasi hari + jam_mulai harus unik — kecuali jadwal ini sendiri
            'hari'         => [
                'required', 'string',
                Rule::unique('jadwal_ibadah', 'hari')
                    ->where('jam_mulai', $jamMulai)
                    ->ignore($id),
            ],
            'jam_mulai'    => ['required', 'date_format:H:i'],
            'pendeta'      => 'nullable|string|max:255', // opsional (revisi klien 2026-10-28)
            'lokasi'       => 'nullable|string|max:255',
            'status'       => 'nullable|in:draft,publish',
        ], [
            'hari.unique'          => self::PESAN_HARI_JAM_DUPLIKAT,
            'jam_mulai.date_format' => self::PESAN_JAM_FORMAT,
        ]);

        $jadwal              = JadwalIbadah::findOrFail($id);
        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
        // Kolom pendeta NOT NULL di DB → kosong disimpan sebagai '' (tanpa migrasi)
        $validated['pendeta'] = trim((string) ($validated['pendeta'] ?? ''));
        $validated['status'] = $validated['status'] ?? $jadwal->status ?? 'publish';

        try {
            $jadwal->update($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index (hari, jam_mulai) di level DB
            $this->rethrowUniqueViolation($e, 'hari', self::PESAN_HARI_JAM_DUPLIKAT);
        }

        return response()->json([
            'message' => 'Jadwal ibadah berhasil diperbarui!',
            'data'    => $jadwal,
        ]);
    }

    /**
     * Remove the specified jadwal ibadah.
     */
    public function destroy(string $id): JsonResponse
    {
        $jadwal = JadwalIbadah::findOrFail($id);
        $jadwal->delete();

        return response()->json(['message' => 'Jadwal ibadah berhasil dihapus!']);
    }
}
