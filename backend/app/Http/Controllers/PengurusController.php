<?php

namespace App\Http\Controllers;

use App\Models\Pengurus;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PengurusController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        // Urutkan sesuai nomor urutan (1..N) — id sebagai tiebreaker stabil
        $query = Pengurus::orderBy('urutan')->orderBy('id');

        // Public: hanya tampilkan yang published
        if (!auth()->check() || !auth()->user()->isAdmin()) {
            $query->where('status', 'publish');
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            // Biodata baru: nama_panggilan (singkat) + nama_lengkap; `nama` legacy tetap diterima
            'nama'           => 'nullable|string|max:255',
            'nama_panggilan' => 'nullable|string|max:100',
            'nama_lengkap'   => 'required_without:nama|nullable|string|max:255',
            'tempat_lahir'   => 'nullable|string|max:100',
            'tanggal_lahir'  => 'nullable|date',
            'jabatan'        => 'required|string|max:255',
            'deskripsi'      => 'nullable|string',
            'urutan'         => 'nullable|integer|min:1',
            'status'         => 'required|in:draft,publish',
        ]);

        // Normalisasi nama: nama_lengkap wajib tersimpan; `nama` legacy = nama_lengkap
        $validated['nama_lengkap'] = $validated['nama_lengkap'] ?? $validated['nama'];
        $validated['nama']         = $validated['nama_lengkap'];
        $validated['nama_panggilan'] = $validated['nama_panggilan'] ?? $validated['nama_lengkap'];

        // Urutan otomatis: bila tidak diisi, pakai nomor berikutnya
        if (!$request->filled('urutan')) {
            $validated['urutan'] = (Pengurus::max('urutan') ?? 0) + 1;
        }

        // Handle foto upload — validasi ketat (format, ukuran, resolusi, rasio)
        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('pengurus')],
                ImageValidation::messages('pengurus', 'foto'),
            );
            $validated['foto'] = $request->file('foto')->store('pengurus', 'public');
        }

        $pengurus = Pengurus::create($validated);

        // Letakkan pada posisi yang dipilih (dropdown) secara deterministik
        $this->reposition($pengurus, (int) $pengurus->urutan);

        return response()->json(['message' => 'Pengurus berhasil ditambahkan.', 'data' => $pengurus->refresh()], 201);
    }

    /**
     * Reorder batch — tombol naik/turun di admin.
     * Menerima daftar id PENGURUS BERURUTAN (1..N), lalu menulis urutan
     * sesuai posisinya dalam satu transaksi. Renormalisasi di akhir menjaga
     * tidak ada nomor ganda meski daftar tidak lengkap.
     */
    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'ids'   => 'required|array|min:1',
            'ids.*' => 'required|integer|distinct|exists:pengurus,id',
        ]);

        $ids = array_map('intval', $validated['ids']);

        DB::transaction(function () use ($ids) {
            foreach ($ids as $i => $id) {
                Pengurus::where('id', $id)->update(['urutan' => $i + 1]);
            }

            // Safeguard: rapiakan sisa pengurus yang tidak ada di daftar (1..N, tanpa ganda)
            $this->renormalizeUrutan();
        });

        return response()->json(['message' => 'Urutan pengurus berhasil diubah.']);
    }

    public function show(Pengurus $pengurus): JsonResponse
    {
        if ($pengurus->status !== 'publish') {
            if (!auth()->check() || !auth()->user()->isAdmin()) {
                abort(404, 'Pengurus tidak ditemukan.');
            }
        }

        return response()->json($pengurus);
    }

    public function update(Request $request, Pengurus $pengurus): JsonResponse
    {
        $validated = $request->validate([
            // Biodata baru: nama_panggilan (singkat) + nama_lengkap; `nama` legacy tetap diterima
            'nama'           => 'nullable|string|max:255',
            'nama_panggilan' => 'nullable|string|max:100',
            'nama_lengkap'   => 'required_without:nama|nullable|string|max:255',
            'tempat_lahir'   => 'nullable|string|max:100',
            'tanggal_lahir'  => 'nullable|date',
            'jabatan'        => 'required|string|max:255',
            'deskripsi'      => 'nullable|string',
            'urutan'         => 'nullable|integer|min:1',
            'status'         => 'required|in:draft,publish',
        ]);

        // Normalisasi nama: nama_lengkap wajib tersimpan; `nama` legacy = nama_lengkap
        $validated['nama_lengkap'] = $validated['nama_lengkap'] ?? $validated['nama'] ?? $pengurus->nama;
        $validated['nama']         = $validated['nama_lengkap'];
        $validated['nama_panggilan'] = $validated['nama_panggilan'] ?? $validated['nama_lengkap'];

        if ($request->hasFile('foto')) {
            $request->validate(
                ['foto' => ImageValidation::rules('pengurus')],
                ImageValidation::messages('pengurus', 'foto'),
            );
            $oldRaw = $pengurus->getRawOriginal('foto');
            if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
                Storage::disk('public')->delete($oldRaw);
            }
            $validated['foto'] = $request->file('foto')->store('pengurus', 'public');
        }

        $pengurus->update($validated);

        if ($request->filled('urutan')) {
            // Posisi diubah lewat dropdown → pindahkan secara deterministik
            $this->reposition($pengurus, (int) $pengurus->urutan);
        } else {
            // Urutan tidak dikirim → pertahankan posisi; rapiikan ke 1..N
            $this->renormalizeUrutan();
        }

        return response()->json(['message' => 'Pengurus berhasil diperbarui.', 'data' => $pengurus->refresh()]);
    }

    public function destroy(Pengurus $pengurus): JsonResponse
    {
        $oldRaw = $pengurus->getRawOriginal('foto');
        if ($oldRaw && !str_starts_with($oldRaw, 'data:') && !str_starts_with($oldRaw, 'http')) {
            Storage::disk('public')->delete($oldRaw);
        }

        $pengurus->delete();

        // Safeguard: renormalisasi urutan 1..N agar tidak ada nomor ganda
        $this->renormalizeUrutan();

        return response()->json(['message' => 'Pengurus berhasil dihapus.']);
    }

    /**
     * Letakkan pengurus pada posisi target (1..N) secara DETERMINISTIK.
     *
     * Urutan relatif pengurus lain dipertahankan, lalu seluruh daftar ditulis
     * ulang 1..N — jadi pilihan "Posisi N" di dropdown selalu akurat:
     * - create: item baru tersisip tepat di posisi yang dipilih
     * - update: item pindah tepat ke posisi yang dipilih
     * Dijamin tidak ada nomor duplikat.
     */
    private function reposition(Pengurus $pengurus, int $target): void
    {
        $others = Pengurus::where('id', '!=', $pengurus->id)
            ->orderBy('urutan')->orderBy('id')
            ->get(['id']);

        $ids = $others->pluck('id')->all();
        array_splice($ids, max(0, $target - 1), 0, $pengurus->id);

        foreach ($ids as $i => $id) {
            Pengurus::where('id', $id)->update(['urutan' => $i + 1]);
        }
    }

    /**
     * Renormalisasi urutan pengurus menjadi 1..N sesuai urutan saat ini
     * (dipakai saat hapus / reorder).
     */
    private function renormalizeUrutan(): void
    {
        $items = Pengurus::orderBy('urutan')->orderBy('id')->get(['id', 'urutan']);
        foreach ($items->values() as $i => $item) {
            $expected = $i + 1;
            if ((int) $item->urutan !== $expected) {
                Pengurus::where('id', $item->id)->update(['urutan' => $expected]);
            }
        }
    }
}
