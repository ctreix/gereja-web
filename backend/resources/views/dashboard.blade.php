<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Dashboard Ringkasan Gereja') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">

            {{-- Kartu Statistik --}}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-blue-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Jemaat Terdaftar</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalJemaat }} <span class="text-lg font-normal text-gray-500">Orang</span></div>
                </div>

                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-green-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Jadwal Ibadah</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalJadwal }} <span class="text-lg font-normal text-gray-500">Sesi</span></div>
                </div>

                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-purple-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase tracking-wide">Total Log Absensi</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalAbsensi }} <span class="text-lg font-normal text-gray-500">Hadir</span></div>
                </div>
            </div>

            {{-- Grafik Perkembangan Kehadiran per Minggu --}}
            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                <h3 class="text-lg font-bold text-gray-800 mb-1">Grafik Perkembangan Kehadiran Jemaat</h3>
                <p class="text-sm text-gray-500 mb-6">Tren kehadiran 4 minggu terakhir</p>

                <div class="relative" style="height: 350px;">
                    <canvas id="absensiChart"></canvas>
                </div>
            </div>

        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
        const ctx = document.getElementById('absensiChart').getContext('2d');

        const weekLabels = {!! json_encode($weekLabels) !!};
        const weekData   = {!! json_encode($weekData) !!};

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: weekLabels,
                datasets: [{
                    label: 'Jumlah Jemaat Hadir',
                    data: weekData,
                    backgroundColor: 'rgba(59, 130, 246, 0.15)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 3,
                    pointBackgroundColor: 'rgba(59, 130, 246, 1)',
                    pointRadius: 6,
                    pointHoverRadius: 8,
                    fill: true,
                    tension: 0.4,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { stepSize: 1 },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: (ctx) => ` ${ctx.parsed.y} Jemaat Hadir`
                        }
                    }
                }
            }
        });
    </script>
</x-app-layout>