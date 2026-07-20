<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Detail Transaksi Keuangan') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-3xl mx-auto sm:px-6 lg:px-8">
            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">

                <div class="space-y-4">
                    <div class="flex border-b border-gray-100 pb-4">
                        <span class="w-40 text-sm font-semibold text-gray-500 uppercase tracking-wide">Jenis</span>
                        <span>
                            @if($keuangan->jenis === 'pemasukan')
                                <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 uppercase">Pemasukan</span>
                            @else
                                <span class="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 uppercase">Pengeluaran</span>
                            @endif
                        </span>
                    </div>

                    <div class="flex border-b border-gray-100 pb-4">
                        <span class="w-40 text-sm font-semibold text-gray-500 uppercase tracking-wide">Nominal</span>
                        <span class="text-lg font-bold text-gray-900">Rp {{ number_format($keuangan->nominal, 0, ',', '.') }}</span>
                    </div>

                    <div class="flex border-b border-gray-100 pb-4">
                        <span class="w-40 text-sm font-semibold text-gray-500 uppercase tracking-wide">Tanggal</span>
                        <span class="text-gray-900">{{ \Carbon\Carbon::parse($keuangan->tanggal_transaksi)->translatedFormat('d F Y') }}</span>
                    </div>

                    <div class="flex border-b border-gray-100 pb-4">
                        <span class="w-40 text-sm font-semibold text-gray-500 uppercase tracking-wide">Keterangan</span>
                        <span class="text-gray-700">{{ $keuangan->keterangan }}</span>
                    </div>

                    <div class="flex">
                        <span class="w-40 text-sm font-semibold text-gray-500 uppercase tracking-wide">Dicatat oleh</span>
                        <span class="text-gray-700">{{ $keuangan->user->name }}</span>
                    </div>
                </div>

                <div class="flex items-center space-x-3 mt-8">
                    <a href="{{ route('keuangan.index') }}"
                       class="inline-flex items-center px-4 py-2 bg-gray-200 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest hover:bg-gray-300 transition">
                        ← Kembali
                    </a>
                    <a href="{{ route('keuangan.edit', $keuangan->id) }}"
                       class="inline-flex items-center px-4 py-2 bg-blue-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-blue-700 transition">
                        Edit Transaksi
                    </a>
                    <form action="{{ route('keuangan.destroy', $keuangan->id) }}" method="POST" class="inline-block"
                          onsubmit="return confirm('Hapus transaksi ini secara permanen?')">
                        @csrf
                        @method('DELETE')
                        <button type="submit"
                                class="inline-flex items-center px-4 py-2 bg-red-600 rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 transition">
                            Hapus
                        </button>
                    </form>
                </div>

            </div>
        </div>
    </div>
</x-app-layout>
