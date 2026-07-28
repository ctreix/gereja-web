<?php

namespace App\Http\Controllers;

use App\Models\PengaturanWebsite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PengaturanWebsiteController extends Controller
{
    /**
     * Public: ambil data pengaturan website (single row).
     */
    public function show(): JsonResponse
    {
        $settings = PengaturanWebsite::first();
        if (!$settings) {
            $settings = PengaturanWebsite::create([]);
        }
        return response()->json($settings);
    }

    /**
     * Admin: update data pengaturan website.
     */
    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nama_gereja'      => 'nullable|string|max:255',
            'tentang_gereja'   => 'nullable|string',
            'alamat'           => 'nullable|string|max:500',
            'google_maps'      => 'nullable|string|max:500',
            'nomor_telepon'    => 'nullable|string|max:50',
            'email'            => 'nullable|email|max:255',
            'instagram'        => 'nullable|string|max:255',
            'facebook'         => 'nullable|string|max:255',
            'youtube'          => 'nullable|string|max:255',
            'whatsapp'         => 'nullable|string|max:255',
            'jam_ibadah_sesi1' => 'nullable|string|max:100',
            'jam_ibadah_sesi2' => 'nullable|string|max:100',
            'lokasi_ibadah'    => 'nullable|string|max:255',
            'tahun_berdiri'    => 'nullable|string|max:20',
            'jumlah_jemaat'    => 'nullable|string|max:20',
            'jumlah_komisi'    => 'nullable|string|max:20',
            'deskripsi_singkat' => 'nullable|string',
        ]);

        // Ambil settings sekali saja untuk reuse
        $settings = PengaturanWebsite::first();

        // Handle logo upload — hapus file lama jika ada
        if ($request->hasFile('logo')) {
            $request->validate(['logo' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            if ($settings && $settings->getRawOriginal('logo')) {
                Storage::disk('public')->delete($settings->getRawOriginal('logo'));
            }
            $path = $request->file('logo')->store('logo', 'public');
            $validated['logo'] = $path;
        }

        // Handle hero_image upload — hapus file lama jika ada
        if ($request->hasFile('hero_image')) {
            $request->validate(['hero_image' => 'file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);
            if ($settings && $settings->getRawOriginal('hero_image')) {
                Storage::disk('public')->delete($settings->getRawOriginal('hero_image'));
            }
            $path = $request->file('hero_image')->store('hero', 'public');
            $validated['hero_image'] = $path;
        }

        if (!$settings) {
            $settings = PengaturanWebsite::create($validated);
        } else {
            $settings->update($validated);
        }

        return response()->json(['message' => 'Pengaturan website berhasil diperbarui.', 'data' => $settings]);
    }

    /**
     * Admin: upload logo saja (opsional).
     */
    public function uploadLogo(Request $request): JsonResponse
    {
        $request->validate(['logo' => 'required|file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);

        $settings = PengaturanWebsite::first() ?? PengaturanWebsite::create([]);
        if ($settings->getRawOriginal('logo')) {
            Storage::disk('public')->delete($settings->getRawOriginal('logo'));
        }
        $path = $request->file('logo')->store('logo', 'public');
        $settings->update(['logo' => $path]);

        return response()->json(['message' => 'Logo berhasil diupload.', 'data' => $settings]);
    }

    /**
     * Admin: upload hero image saja (opsional).
     */
    public function uploadHero(Request $request): JsonResponse
    {
        $request->validate(['hero_image' => 'required|file|image|mimes:jpeg,png,webp,gif,avif|max:5120']);

        $settings = PengaturanWebsite::first() ?? PengaturanWebsite::create([]);
        if ($settings->getRawOriginal('hero_image')) {
            Storage::disk('public')->delete($settings->getRawOriginal('hero_image'));
        }
        $path = $request->file('hero_image')->store('hero', 'public');
        $settings->update(['hero_image' => $path]);

        return response()->json(['message' => 'Hero image berhasil diupload.', 'data' => $settings]);
    }
}
