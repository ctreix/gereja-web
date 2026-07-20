<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Laporan Keuangan Gereja') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-5xl mx-auto sm:px-6 lg:px-8 space-y-8">

            {{-- ─── Info Note ─── --}}
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
                ℹ️ Anda melihat <strong>ringkasan keuangan</strong> gereja. Detail setiap transaksi hanya dapat diakses oleh admin.
            </div>

            {{-- ─── Kartu Ringkasan ─── --}}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-white rounded-xl shadow-sm border-l-4 border-green-500 p-6">
                    <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Total Pemasukan</p>
                    <p class="text-3xl font-bold text-green-700 mt-2">Rp {{ number_format($totalPemasukan, 0, ',', '.') }}</p>
                </div>

                <div class="bg-white rounded-xl shadow-sm border-l-4 border-red-500 p-6">
                    <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Total Pengeluaran</p>
                    <p class="text-3xl font-bold text-red-700 mt-2">Rp {{ number_format($totalPengeluaran, 0, ',', '.') }}</p>
                </div>

                <div class="bg-white rounded-xl shadow-sm border-l-4 border-blue-500 p-6">
                    <p class="text-sm text-gray-500 font-semibold uppercase tracking-wide">Saldo Bersih</p>
                    <p class="text-3xl font-bold {{ $saldo >= 0 ? 'text-blue-700' : 'text-red-700' }} mt-2">
                        {{ $saldo < 0 ? '-' : '' }}Rp {{ number_format(abs($saldo), 0, ',', '.') }}
                    </p>
                    @if($saldo < 0)
                        <p class="text-xs text-red-500 mt-1">⚠️ Defisit</p>
                    @else
                        <p class="text-xs text-green-500 mt-1">✅ Surplus</p>
                    @endif
                </div>
            </div>

            {{-- ─── Grafik Pemasukan & Pengeluaran per Bulan ─── --}}
            <div class="bg-white rounded-xl shadow-sm p-6">
                <h3 class="text-lg font-bold text-gray-800 mb-1">Grafik Keuangan 6 Bulan Terakhir</h3>
                <p class="text-sm text-gray-500 mb-6">Perbandingan pemasukan dan pengeluaran per bulan</p>

                <div class="relative" style="height: 300px;">
                    <canvas id="keuanganChart"></canvas>
                </div>
            </div>

        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
        const ctx = document.getElementById('keuanganChart').getContext('2d');

        const labels      = {!! json_encode($bulanLabels) !!};
        const pemasukan   = {!! json_encode($bulanPemasukan) !!};
        const pengeluaran = {!! json_encode($bulanPengeluaran) !!};

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Pemasukan',
                        data: pemasukan,
                        backgroundColor: 'rgba(34, 197, 94, 0.7)',
                        borderColor: 'rgba(34, 197, 94, 1)',
                        borderWidth: 1,
                        borderRadius: 5,
                    },
                    {
                        label: 'Pengeluaran',
                        data: pengeluaran,
                        backgroundColor: 'rgba(239, 68, 68, 0.7)',
                        borderColor: 'rgba(239, 68, 68, 1)',
                        borderWidth: 1,
                        borderRadius: 5,
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: (val) => 'Rp ' + val.toLocaleString('id-ID')
                        },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: { grid: { display: false } }
                },
                plugins: {
                    legend: { position: 'bottom' },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => ` ${ctx.dataset.label}: Rp ${ctx.parsed.y.toLocaleString('id-ID')}`
                        }
                    }
                }
            }
        });
    </script>
</x-app-layout>
