<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Edit Jadwal Ibadah') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-4xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">

                <form action="{{ route('jadwal.update', $jadwal->id) }}" method="POST">
                    @csrf
                    @method('PUT')

                    {{-- Nama Ibadah --}}
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Nama Ibadah</label>
                        <input type="text" name="nama_ibadah" value="{{ $jadwal->nama_ibadah }}" required
                               class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                    </div>

                    {{-- Jenis Ibadah --}}
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Jenis Ibadah</label>
                        <select name="jenis_ibadah" required
                                class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                            <option value="raya"   {{ $jadwal->jenis_ibadah == 'raya'   ? 'selected' : '' }}>Ibadah Raya</option>
                            <option value="harian" {{ $jadwal->jenis_ibadah == 'harian' ? 'selected' : '' }}>Ibadah Harian</option>
                        </select>
                    </div>

                    {{-- Hari & Jam --}}
                    <div class="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Hari</label>
                            <select name="hari" required
                                    class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                                @foreach(['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'] as $hari)
                                    <option value="{{ $hari }}" {{ $jadwal->hari == $hari ? 'selected' : '' }}>{{ $hari }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div>
                            <label class="block text-gray-700 text-sm font-bold mb-2">Jam Mulai</label>
                            <input type="time" name="jam_mulai"
                                   value="{{ \Carbon\Carbon::parse($jadwal->jam_mulai)->format('H:i') }}" required
                                   class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                        </div>
                    </div>

                    {{-- Pendeta --}}
                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Pendeta / Pembicara</label>
                        <input type="text" name="pendeta" value="{{ $jadwal->pendeta }}" required
                               class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                    </div>

                    {{-- Lokasi --}}
                    <div class="mb-6">
                        <label class="block text-gray-700 text-sm font-bold mb-2">Lokasi</label>
                        <input type="text" name="lokasi" value="{{ $jadwal->lokasi }}"
                               class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline">
                    </div>

                    <div class="flex items-center justify-between">
                        <button type="submit"
                                class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
                            Perbarui Jadwal
                        </button>
                        <a href="{{ route('jadwal.index') }}"
                           class="text-sm text-gray-600 hover:text-gray-900 underline">Batal</a>
                    </div>
                </form>

            </div>
        </div>
    </div>
</x-app-layout>