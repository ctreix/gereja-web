<?php

namespace App\Http\Controllers;

use App\Models\Keuangan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KeuanganController extends Controller
{
    /**
     * Display a full paginated listing for admin.
     */
    public function index(): JsonResponse
    {
        $keuangans = Keuangan::with('user')
            ->orderBy('tanggal_transaksi', 'desc')
            ->paginate(15);

        return response()->json($keuangans);
    }

    /**
     * Display a read-only financial summary for jemaat (anggota).
     * Hides individual transaction details.
     */
    public function ringkasan(): JsonResponse
    {
        $totalPemasukan   = Keuangan::where('jenis', 'pemasukan')->sum('nominal');
        $totalPengeluaran = Keuangan::where('jenis', 'pengeluaran')->sum('nominal');
        $saldo            = $totalPemasukan - $totalPengeluaran;

        // Data per bulan (6 bulan terakhir) untuk grafik
        $bulanLabels      = [];
        $bulanPemasukan   = [];
        $bulanPengeluaran = [];

        for ($i = 5; $i >= 0; $i--) {
            $bulan              = now()->subMonths($i);
            $bulanLabels[]      = $bulan->translatedFormat('M Y');
            $bulanPemasukan[]   = (float) Keuangan::where('jenis', 'pemasukan')
                ->whereYear('tanggal_transaksi', $bulan->year)
                ->whereMonth('tanggal_transaksi', $bulan->month)
                ->sum('nominal');
            $bulanPengeluaran[] = (float) Keuangan::where('jenis', 'pengeluaran')
                ->whereYear('tanggal_transaksi', $bulan->year)
                ->whereMonth('tanggal_transaksi', $bulan->month)
                ->sum('nominal');
        }

        return response()->json([
            'total_pemasukan'   => $totalPemasukan,
            'total_pengeluaran' => $totalPengeluaran,
            'saldo'             => $saldo,
            'grafik'            => [
                'labels'      => $bulanLabels,
                'pemasukan'   => $bulanPemasukan,
                'pengeluaran' => $bulanPengeluaran,
            ],
        ]);
    }

    /**
     * Store a newly created keuangan transaction.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'jenis'             => 'required|in:pemasukan,pengeluaran',
            'nominal'           => 'required|numeric|min:0.01',
            'keterangan'        => 'required|string|max:255',
            'tanggal_transaksi' => 'required|date',
        ]);

        $validated['user_id'] = auth()->id();

        $keuangan = Keuangan::create($validated);

        return response()->json([
            'message' => 'Transaksi keuangan berhasil dicatat.',
            'data'    => $keuangan,
        ], 201);
    }

    /**
     * Display the specified keuangan transaction.
     */
    public function show(Keuangan $keuangan): JsonResponse
    {
        return response()->json($keuangan->load('user'));
    }

    /**
     * Update the specified keuangan transaction.
     */
    public function update(Request $request, Keuangan $keuangan): JsonResponse
    {
        $validated = $request->validate([
            'jenis'             => 'required|in:pemasukan,pengeluaran',
            'nominal'           => 'required|numeric|min:0.01',
            'keterangan'        => 'required|string|max:255',
            'tanggal_transaksi' => 'required|date',
        ]);

        $keuangan->update($validated);

        return response()->json([
            'message' => 'Transaksi keuangan berhasil diperbarui.',
            'data'    => $keuangan,
        ]);
    }

    /**
     * Remove the specified keuangan transaction.
     */
    public function destroy(Keuangan $keuangan): JsonResponse
    {
        $keuangan->delete();

        return response()->json(['message' => 'Transaksi keuangan berhasil dihapus.']);
    }
}