<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Menejemen Absensi Jemaat') }}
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
                    <h3 class="text-lg font-bold text-gray-800">Riwayat Kehadiran Jemaat</h3>
                    <a href="{{ route('absensi.create') }}" style="background-color: #3b82f6; color: #ffffff; padding: 8px 16px; border-radius: 6px; display: inline-block; font-size: 14px; font-weight: 500; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                        + Catat Absen Manual
                    </a>
                </div>

                <div class="overflow-x-auto">
                    <table class="min-w-full table-auto border-collapse border border-gray-200">
                        <thead>
                            <tr class="bg-gray-100 text-left text-sm font-semibold text-gray-700">
                                <th class="px-4 py-3 border-b border-gray-200">No</th>
                                <th class="px-4 py-3 border-b border-gray-200">Nama Jemaat</th>
                                <th class="px-4 py-3 border-b border-gray-200">Email</th>
                                <th class="px-4 py-3 border-b border-gray-200">Mengikuti Ibadah</th>
                                <th class="px-4 py-3 border-b border-gray-200">Waktu Scan/Hadir</th>
                            </tr>
                        </thead>
                        <tbody class="text-sm text-gray-600">
                            @forelse($absensi as $index => $item)
                                <tr class="hover:bg-gray-50 border-b border-gray-200">
                                    <td class="px-4 py-3">{{ $index + 1 }}</td>
                                    <td class="px-4 py-3 font-medium text-gray-900">{{ $item->user->name }}</td>
                                    <td class="px-4 py-3">{{ $item->user->email }}</td>
                                    <td class="px-4 py-3">
                                        <span class="font-semibold text-blue-600">{{ $item->jadwalIbadah->nama_ibadah }}</span> 
                                        ({{ $item->jadwalIbadah->hari }})
                                    </td>
                                    <td class="px-4 py-3">{{ \Carbon\Carbon::parse($item->waktu_hadir)->format('d M Y - H:i') }} WIB</td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="5" class="px-4 py-8 text-center text-gray-500">
                                        Belum ada data kehadiran jemaat hari ini.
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