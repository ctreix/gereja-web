<?php

namespace App\Http\Controllers;

use App\Models\JadwalKomisi;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class JadwalKomisiController extends Controller
{
    /** Pesan untuk kombinasi komisi+hari+jam yang sudah terpakai (lapisan API & DB). */
    const PESAN_HARI_JAM_DUPLIKAT = 'Komisi ini sudah memiliki jadwal pada hari dan jam tersebut. Pilih hari atau jam lain.';

    /**
     * Display a listing of the jadwal komisi.
     */
    public function index(): JsonResponse
    {
        $query = JadwalKomisi::with('komisi:id,nama,icon')
            ->orderBy('hari', 'asc')
            ->orderBy('jam_mulai', 'asc');

        // Public: hanya tampilkan yang published
        // Admin (via /admin prefix): tampilkan semua termasuk draft
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    /**
     * Store a newly created jadwal komisi.
     */
    public function store(Request $request): JsonResponse
    {
        // Normalisasi jam terlebih dahulu (helper di base Controller).
        $jamMulai = $this->normalizeJam((string) $request->input('jam_mulai', ''));
        $request->merge(['jam_mulai' => $jamMulai]);

        $validated = $request->validate([
            'komisi_id'      => 'required|exists:komisis,id',
            'nama_kegiatan'  => 'required|string|max:255',
            // Kombinasi komisi + hari + jam_mulai harus unik
            'hari'           => [
                'required', 'string',
                Rule::unique('jadwal_komisi', 'hari')
                    ->where('komisi_id', $request->input('komisi_id'))
                    ->where('jam_mulai', $jamMulai),
            ],
            'jam_mulai'      => ['required', 'date_format:H:i'],
            'lokasi'         => 'nullable|string|max:255',
            'status'         => 'nullable|in:draft,publish',
        ], [
            'hari.unique'           => self::PESAN_HARI_JAM_DUPLIKAT,
            'jam_mulai.date_format' => self::PESAN_JAM_FORMAT,
        ]);

        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
        $validated['status'] = $validated['status'] ?? 'publish';

        try {
            $jadwal = JadwalKomisi::create($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index (komisi_id, hari, jam_mulai) di level DB
            $this->rethrowUniqueViolation($e, 'hari', self::PESAN_HARI_JAM_DUPLIKAT);
        }

        return response()->json([
            'message' => 'Jadwal komisi berhasil ditambahkan!',
            'data'    => $jadwal->load('komisi:id,nama,icon'),
        ], 201);
    }

    /**
     * Display the specified jadwal komisi.
     */
    public function show(string $id): JsonResponse
    {
        $jadwal = JadwalKomisi::with('komisi:id,nama,icon')->findOrFail($id);

        // Public: hanya boleh lihat yang published
        // Admin: bisa lihat draft
        if ($jadwal->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Jadwal komisi tidak ditemukan.');
            }
        }

        return response()->json($jadwal);
    }

    /**
     * Update the specified jadwal komisi.
     */
    public function update(Request $request, string $id): JsonResponse
    {
        // Normalisasi jam terlebih dahulu (helper di base Controller).
        $jamMulai = $this->normalizeJam((string) $request->input('jam_mulai', ''));
        $request->merge(['jam_mulai' => $jamMulai]);

        $validated = $request->validate([
            'komisi_id'      => 'required|exists:komisis,id',
            'nama_kegiatan'  => 'required|string|max:255',
            // Kombinasi komisi + hari + jam_mulai harus unik — kecuali jadwal ini sendiri
            'hari'           => [
                'required', 'string',
                Rule::unique('jadwal_komisi', 'hari')
                    ->where('komisi_id', $request->input('komisi_id'))
                    ->where('jam_mulai', $jamMulai)
                    ->ignore($id),
            ],
            'jam_mulai'      => ['required', 'date_format:H:i'],
            'lokasi'         => 'nullable|string|max:255',
            'status'         => 'nullable|in:draft,publish',
        ], [
            'hari.unique'           => self::PESAN_HARI_JAM_DUPLIKAT,
            'jam_mulai.date_format' => self::PESAN_JAM_FORMAT,
        ]);

        $jadwal              = JadwalKomisi::findOrFail($id);
        $validated['lokasi'] = $validated['lokasi'] ?? 'Main Hall Gereja';
        $validated['status'] = $validated['status'] ?? $jadwal->status ?? 'publish';

        try {
            $jadwal->update($validated);
        } catch (QueryException $e) {
            // Safety net race condition — unique index (komisi_id, hari, jam_mulai) di level DB
            $this->rethrowUniqueViolation($e, 'hari', self::PESAN_HARI_JAM_DUPLIKAT);
        }

        return response()->json([
            'message' => 'Jadwal komisi berhasil diperbarui!',
            'data'    => $jadwal->load('komisi:id,nama,icon'),
        ]);
    }

    /**
     * Remove the specified jadwal komisi.
     */
    public function destroy(string $id): JsonResponse
    {
        $jadwal = JadwalKomisi::findOrFail($id);
        $jadwal->delete();

        return response()->json(['message' => 'Jadwal komisi berhasil dihapus!']);
    }
}
