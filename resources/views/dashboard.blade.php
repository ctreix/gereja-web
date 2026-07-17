<x-app-layout>
    <x-slot name="header">
        <h2 class="font-semibold text-xl text-gray-800 leading-tight">
            {{ __('Dashboard Ringkasan Gereja') }}
        </h2>
    </x-slot>

    <div class="py-12">
        <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-blue-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase">Total Jemaat Terdaftar</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalJemaat }} Orang</div>
                </div>

                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-green-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase">Total Jadwal Ibadah</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalJadwal }} Sesi</div>
                </div>

                <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border-l-4 border-purple-500">
                    <div class="text-sm font-semibold text-gray-500 uppercase">Total Log Absensi</div>
                    <div class="text-3xl font-bold text-gray-800 mt-2">{{ $totalAbsensi }} Hadir</div>
                </div>
            </div>

            <div class="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                <h3 class="text-lg font-bold text-gray-800 mb-6 text-center">Grafik Statistik Kehadiran Jemaat per Jadwal Ibadah</h3>
                
                <div class="relative" style="height: 350px;">
                    <canvas id="absensiChart"></canvas>
                </div>
            </div>

        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script>
        // Konfigurasi Chart.js
        const ctx = document.getElementById('absensiChart').getContext('2d');
        
        // Menerima data dari Controller Laravel (diubah menjadi format JS JSON)
        const labelData = {!! json_encode($labels) !!};
        const valueData = {!! json_encode($data) !!};

        new Chart(ctx, {
            type: 'bar', // Tipe grafik batang
            data: {
                labels: labelData,
                datasets: [{
                    label: 'Jumlah Jemaat Hadir',
                    data: valueData,
                    backgroundColor: 'rgba(59, 130, 246, 0.7)', // Warna Biru Tailwind
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 6 // Membuat sudut batang sedikit membulat
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1 // Memastikan angka di sumbu Y bulat (tidak desimal)
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false // Sembunyikan legenda atas karena label sudah jelas
                    }
                }
            }
        });
    </script>
</x-app-layout>