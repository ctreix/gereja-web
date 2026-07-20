<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\JadwalIbadah;

class JadwalIbadahController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $jadwal = JadwalIbadah::all();

        return view('admin.jadwal.index', compact('jadwal'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return view('admin.jadwal.create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama_ibadah'   => 'required|string|max:255',
            'jenis_ibadah'  => 'required|in:raya,harian',
            'hari'          => 'required|string',
            'jam_mulai'     => 'required',
            'pendeta'       => 'required|string|max:255',
            'lokasi'        => 'nullable|string|max:255',
        ]);

        JadwalIbadah::create([
            'nama_ibadah'  => $request->nama_ibadah,
            'jenis_ibadah' => $request->jenis_ibadah,
            'hari'         => $request->hari,
            'jam_mulai'    => $request->jam_mulai,
            'pendeta'      => $request->pendeta,
            'lokasi'       => $request->lokasi ?? 'Main Hall Gereja',
        ]);

        return redirect()->route('jadwal.index')->with('success', 'Jadwal ibadah berhasil ditambahkan!');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $jadwal = JadwalIbadah::findOrFail($id);

        return view('admin.jadwal.edit', compact('jadwal'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'nama_ibadah'   => 'required|string|max:255',
            'jenis_ibadah'  => 'required|in:raya,harian',
            'hari'          => 'required|string',
            'jam_mulai'     => 'required',
            'pendeta'       => 'required|string|max:255',
            'lokasi'        => 'nullable|string|max:255',
        ]);

        $jadwal = JadwalIbadah::findOrFail($id);
        $jadwal->nama_ibadah  = $request->nama_ibadah;
        $jadwal->jenis_ibadah = $request->jenis_ibadah;
        $jadwal->hari         = $request->hari;
        $jadwal->jam_mulai    = $request->jam_mulai;
        $jadwal->pendeta      = $request->pendeta;
        $jadwal->lokasi       = $request->lokasi ?? 'Main Hall Gereja';
        $jadwal->save();

        return redirect()->route('jadwal.index')->with('success', 'Jadwal ibadah berhasil diperbarui!');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $jadwal = JadwalIbadah::findOrFail($id);
        $jadwal->delete();

        return redirect()->route('jadwal.index')->with('success', 'Jadwal ibadah berhasil dihapus!');
    }
}
