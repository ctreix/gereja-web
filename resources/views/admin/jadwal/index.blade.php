<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Kelola Jadwal Ibadah') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">

            @if(session('success'))
                <div class="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded shadow">
                    {{ session('success') }}
                </div>
            @endif

            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-bold text-gray-800">Daftar Jadwal Ibadah</h3>
                    <a href="{{ route('jadwal.create') }}"
                       style="background-color: #3b82f6; color: #ffffff; padding: 8px 16px; border-radius: 6px; display: inline-block; font-size: 14px; font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                        + Tambah Jadwal
                    </a>
                </div>

                <div class="overflow-x-auto">
                    <table class="min-w-full table-auto border-collapse border border-gray-200">
                        <thead>
                            <tr class="bg-gray-100 text-left text-sm font-semibold text-gray-700">
                                <th class="px-4 py-3 border-b border-gray-200">No</th>
                                <th class="px-4 py-3 border-b border-gray-200">Nama Ibadah</th>
                                <th class="px-4 py-3 border-b border-gray-200">Jenis</th>
                                <th class="px-4 py-3 border-b border-gray-200">Hari</th>
                                <th class="px-4 py-3 border-b border-gray-200">Jam Mulai</th>
                                <th class="px-4 py-3 border-b border-gray-200">Pendeta</th>
                                <th class="px-4 py-3 border-b border-gray-200">Lokasi</th>
                                <th class="px-4 py-3 border-b border-gray-200 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody class="text-sm text-gray-600">
                            @forelse($jadwal as $index => $item)
                                <tr class="hover:bg-gray-50 border-b border-gray-200">
                                    <td class="px-4 py-3">{{ $index + 1 }}</td>
                                    <td class="px-4 py-3 font-medium text-gray-900">{{ $item->nama_ibadah }}</td>
                                    <td class="px-4 py-3">
                                        @if($item->jenis_ibadah === 'raya')
                                            <span class="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Ibadah Raya</span>
                                        @else
                                            <span class="px-2 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800">Ibadah Harian</span>
                                        @endif
                                    </td>
                                    <td class="px-4 py-3">{{ $item->hari }}</td>
                                    <td class="px-4 py-3">{{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</td>
                                    <td class="px-4 py-3">{{ $item->pendeta }}</td>
                                    <td class="px-4 py-3">{{ $item->lokasi }}</td>
                                    <td class="px-4 py-3 text-center">
                                        <a href="{{ route('jadwal.edit', $item->id) }}"
                                           class="text-blue-600 hover:text-blue-900 mr-3 font-medium">Edit</a>
                                        <form action="{{ route('jadwal.destroy', $item->id) }}" method="POST" class="inline-block"
                                              onsubmit="return confirm('Apakah Anda yakin ingin menghapus jadwal ini?')">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" class="text-red-600 hover:text-red-900 font-medium">Hapus</button>
                                        </form>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="8" class="px-4 py-8 text-center text-gray-500">
                                        Belum ada jadwal ibadah yang ditambahkan.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    </div>
</x-app-layout>