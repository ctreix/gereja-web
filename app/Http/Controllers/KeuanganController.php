<?php

namespace App\Http\Controllers;

use App\Models\Keuangan;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class KeuanganController extends Controller
{
    /**
     * Display a full listing for admin/superadmin.
     */
    public function index(): View
    {
        $keuangans = Keuangan::with('user')
            ->orderBy('tanggal_transaksi', 'desc')
            ->paginate(15);

        return view('admin.keuangan.index', compact('keuangans'));
    }

    /**
     * Display a read-only summary for jemaat (anggota).
     */
    public function ringkasan(): View
    {
        $totalPemasukan  = Keuangan::where('jenis', 'pemasukan')->sum('nominal');
        $totalPengeluaran = Keuangan::where('jenis', 'pengeluaran')->sum('nominal');
        $saldo           = $totalPemasukan - $totalPengeluaran;

        // Data per bulan (6 bulan terakhir) untuk grafik
        $bulanLabels = [];
        $bulanPemasukan = [];
        $bulanPengeluaran = [];

        for ($i = 5; $i >= 0; $i--) {
            $bulan = now()->subMonths($i);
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

        return view('jemaat.keuangan', compact(
            'totalPemasukan',
            'totalPengeluaran',
            'saldo',
            'bulanLabels',
            'bulanPemasukan',
            'bulanPengeluaran'
        ));
    }

    public function create(): View
    {
        return view('admin.keuangan.create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validatedData = $request->validate([
            'jenis'              => 'required|in:pemasukan,pengeluaran',
            'nominal'            => 'required|numeric|min:0.01',
            'keterangan'         => 'required|string|max:255',
            'tanggal_transaksi'  => 'required|date',
        ]);

        $validatedData['user_id'] = auth()->id();

        Keuangan::create($validatedData);

        return redirect()
            ->route('keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil dicatat.');
    }

    public function show(Keuangan $keuangan): View
    {
        return view('admin.keuangan.show', compact('keuangan'));
    }

    public function edit(Keuangan $keuangan): View
    {
        return view('admin.keuangan.edit', compact('keuangan'));
    }

    public function update(Request $request, Keuangan $keuangan): RedirectResponse
    {
        $validatedData = $request->validate([
            'jenis'             => 'required|in:pemasukan,pengeluaran',
            'nominal'           => 'required|numeric|min:0.01',
            'keterangan'        => 'required|string|max:255',
            'tanggal_transaksi' => 'required|date',
        ]);

        $keuangan->update($validatedData);

        return redirect()
            ->route('keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil diperbarui.');
    }

    public function destroy(Keuangan $keuangan): RedirectResponse
    {
        $keuangan->delete();

        return redirect()
            ->route('keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil dihapus.');
    }
}