<?php

namespace App\Http\Controllers;

use App\Models\EventGereja;
use App\Support\ImageValidation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Event Gereja (revisi klien 2026-10-28) — CRUD admin + tampilan publik.
 * Publik hanya melihat event publish yang belum melewati tanggal tampil_sampai.
 */
class EventGerejaController extends Controller
{
    private function isAdmin(): bool
    {
        return auth()->check() && auth()->user()->isAdmin();
    }

    public function index(): JsonResponse
    {
        $query = EventGereja::orderBy('created_at', 'desc');

        if (!$this->isAdmin()) {
            $query->tampilPublik();
        }

        return response()->json($query->get());
    }

    public function show(EventGereja $eventGereja): JsonResponse
    {
        if (!$eventGereja->tampilPublik() && !$this->isAdmin()) {
            abort(404, 'Event tidak ditemukan.');
        }

        return response()->json($eventGereja);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $this->validasi($request);

        if ($request->hasFile('cover')) {
            $request->validate(
                ['cover' => ImageValidation::rules('event')],
                ImageValidation::messages('event', 'cover'),
            );
            $validated['cover'] = $request->file('cover')->store('event', 'public');
        }

        $validated['user_id'] = auth()->id();
        $event = EventGereja::create($validated);

        return response()->json(['message' => 'Event berhasil ditambahkan.', 'data' => $event], 201);
    }

    public function update(Request $request, EventGereja $eventGereja): JsonResponse
    {
        $validated = $this->validasi($request);

        if ($request->hasFile('cover')) {
            $request->validate(
                ['cover' => ImageValidation::rules('event')],
                ImageValidation::messages('event', 'cover'),
            );
            $this->hapusCover($eventGereja);
            $validated['cover'] = $request->file('cover')->store('event', 'public');
        }

        $eventGereja->update($validated);

        return response()->json(['message' => 'Event berhasil diperbarui.', 'data' => $eventGereja->fresh()]);
    }

    public function destroy(EventGereja $eventGereja): JsonResponse
    {
        $this->hapusCover($eventGereja);
        $eventGereja->delete();

        return response()->json(['message' => 'Event berhasil dihapus.']);
    }

    private function validasi(Request $request): array
    {
        return $request->validate([
            'nama'          => 'required|string|max:255',
            'deskripsi'     => 'nullable|string|max:5000',
            'status'        => 'required|in:draft,publish',
            'tampil_sampai' => 'nullable|date',
        ], [
            'nama.required' => 'Nama event wajib diisi.',
        ]);
    }

    private function hapusCover(EventGereja $event): void
    {
        $lama = $event->getRawOriginal('cover');
        if ($lama && !str_starts_with($lama, 'data:') && !str_starts_with($lama, 'http')) {
            Storage::disk('public')->delete($lama);
        }
    }
}
