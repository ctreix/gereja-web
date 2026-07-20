<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            Selamat Datang, {{ $user->name }} 👋
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">

            {{-- ─── Ringkasan Keuangan ─── --}}
            <div>
                <h3 class="text-base font-semibold text-gray-500 uppercase tracking-wide mb-4">Ringkasan Keuangan Gereja</h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div class="bg-white rounded-xl shadow-sm border-l-4 border-green-500 p-6">
                        <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Total Pemasukan</p>
                        <p class="text-2xl font-bold text-green-700 mt-1">Rp {{ number_format($totalPemasukan, 0, ',', '.') }}</p>
                    </div>
                    <div class="bg-white rounded-xl shadow-sm border-l-4 border-red-500 p-6">
                        <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Total Pengeluaran</p>
                        <p class="text-2xl font-bold text-red-700 mt-1">Rp {{ number_format($totalPengeluaran, 0, ',', '.') }}</p>
                    </div>
                    <div class="bg-white rounded-xl shadow-sm border-l-4 border-blue-500 p-6">
                        <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Saldo Bersih</p>
                        <p class="text-2xl font-bold {{ $saldo >= 0 ? 'text-blue-700' : 'text-red-700' }} mt-1">
                            Rp {{ number_format(abs($saldo), 0, ',', '.') }}
                            @if($saldo < 0) <span class="text-sm font-normal text-red-500">(Defisit)</span> @endif
                        </p>
                    </div>
                </div>
                <div class="mt-3 text-right">
                    <a href="{{ route('jemaat.keuangan') }}" class="text-sm text-blue-600 hover:underline">Lihat laporan lengkap →</a>
                </div>
            </div>

            {{-- ─── Jadwal Ibadah Raya ─── --}}
            <div>
                <h3 class="text-base font-semibold text-gray-500 uppercase tracking-wide mb-4">📖 Ibadah Raya</h3>
                @if($jadwalRaya->isEmpty())
                    <p class="text-sm text-gray-400 italic">Belum ada jadwal ibadah raya.</p>
                @else
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        @foreach($jadwalRaya as $item)
                            <div class="bg-white rounded-xl shadow-sm border border-blue-100 p-5">
                                <span class="inline-block bg-blue-600 text-white text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">{{ $item->hari }}</span>
                                <h4 class="text-lg font-bold text-gray-900">{{ $item->nama_ibadah }}</h4>
                                <p class="text-sm text-gray-600 mt-2">🕐 {{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</p>
                                <p class="text-sm text-blue-600 font-medium">👤 {{ $item->pendeta }}</p>
                                <p class="text-sm text-gray-500">📍 {{ $item->lokasi }}</p>
                            </div>
                        @endforeach
                    </div>
                @endif
            </div>

            {{-- ─── Jadwal Ibadah Harian ─── --}}
            <div>
                <h3 class="text-base font-semibold text-gray-500 uppercase tracking-wide mb-4">🕯️ Ibadah Harian</h3>
                @if($jadwalHarian->isEmpty())
                    <p class="text-sm text-gray-400 italic">Belum ada jadwal ibadah harian.</p>
                @else
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        @foreach($jadwalHarian as $item)
                            <div class="bg-white rounded-xl shadow-sm border border-amber-100 p-5">
                                <span class="inline-block bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">{{ $item->hari }}</span>
                                <h4 class="text-lg font-bold text-gray-900">{{ $item->nama_ibadah }}</h4>
                                <p class="text-sm text-gray-600 mt-2">🕐 {{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</p>
                                <p class="text-sm text-amber-600 font-medium">👤 {{ $item->pendeta }}</p>
                                <p class="text-sm text-gray-500">📍 {{ $item->lokasi }}</p>
                            </div>
                        @endforeach
                    </div>
                @endif
            </div>

            {{-- ─── Riwayat Kehadiran Saya ─── --}}
            <div>
                <h3 class="text-base font-semibold text-gray-500 uppercase tracking-wide mb-4">✅ Riwayat Kehadiran Saya (5 Terakhir)</h3>
                <div class="bg-white rounded-xl shadow-sm overflow-hidden">
                    <table class="min-w-full divide-y divide-gray-200 text-sm">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ibadah</th>
                                <th class="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Waktu Hadir</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-100">
                            @forelse($riwayatAbsensi as $absen)
                                <tr class="hover:bg-gray-50">
                                    <td class="px-5 py-3 font-medium text-gray-900">{{ $absen->jadwalIbadah->nama_ibadah ?? '-' }}</td>
                                    <td class="px-5 py-3 text-gray-500">{{ \Carbon\Carbon::parse($absen->waktu_hadir)->format('d M Y - H:i') }} WIB</td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="2" class="px-5 py-6 text-center text-gray-400">Anda belum tercatat hadir di ibadah manapun.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    </div>
</x-app-layout>
