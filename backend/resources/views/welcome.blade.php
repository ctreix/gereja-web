<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Selamat Datang | Gereja Web</title>
    <meta name="description" content="Temukan jadwal ibadah raya dan ibadah harian gereja kami. Bergabunglah bersama kami dalam persekutuan iman yang kudus.">
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 text-gray-800 font-sans antialiased">

    {{-- ─── Navbar ─── --}}
    <nav class="bg-white shadow-sm sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16 items-center">
                <div class="flex-shrink-0 flex items-center">
                    <span class="text-xl font-bold text-blue-600 tracking-wide">GEREJA WEB</span>
                </div>
                <div class="flex items-center space-x-4">
                    @if (Route::has('login'))
                        @auth
                            @if(Auth::user()->role === 'admin')
                                <a href="{{ url('/admin/dashboard') }}"
                                   class="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition">Dashboard Admin</a>
                            @else
                                <a href="{{ route('jemaat.dashboard') }}"
                                   class="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition">Dashboard Saya</a>
                            @endif
                        @else
                            <a href="{{ route('login') }}"
                               class="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition">Login</a>
                        @endauth
                    @endif
                </div>
            </div>
        </div>
    </nav>

    {{-- ─── Hero ─── --}}
    <header class="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 text-white py-24 text-center px-4">
        <h1 class="text-4xl sm:text-5xl font-extrabold mb-4">Selamat Datang di Gereja Web</h1>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">

        {{-- ─── Jadwal Ibadah Raya ─── --}}
        <section id="jadwal-raya">
            <div class="text-center mb-10">
                <span class="inline-block bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">Setiap Minggu</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-2">Ibadah Raya</h2>
                <div class="h-1 w-20 bg-blue-600 mx-auto rounded-full"></div>
                <p class="text-gray-500 mt-3">Ibadah utama bersama seluruh jemaat.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                @forelse($jadwalRaya as $item)
                    <div class="bg-white rounded-xl shadow-md border border-blue-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition duration-300">
                        <div class="bg-blue-50 px-6 py-4 border-b border-blue-100">
                            <span class="inline-block bg-blue-600 text-white text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">
                                {{ $item->hari }}
                            </span>
                            <h3 class="text-xl font-bold text-gray-900">{{ $item->nama_ibadah }}</h3>
                        </div>
                        <div class="p-6 space-y-3">
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">⏰ Waktu:</span>
                                <span>{{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</span>
                            </div>
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">👤 Pendeta:</span>
                                <span class="font-medium text-blue-600">{{ $item->pendeta }}</span>
                            </div>
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">📍 Lokasi:</span>
                                <span>{{ $item->lokasi }}</span>
                            </div>
                        </div>
                    </div>
                @empty
                    <div class="col-span-full text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
                        <p class="text-gray-400 font-medium">Belum ada jadwal ibadah raya yang dipublikasikan.</p>
                    </div>
                @endforelse
            </div>
        </section>

        {{-- ─── Divider ─── --}}
        <div class="border-t border-gray-200"></div>

        {{-- ─── Jadwal Ibadah Harian ─── --}}
        <section id="jadwal-harian">
            <div class="text-center mb-10">
                <span class="inline-block bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">Setiap Hari</span>
                <h2 class="text-3xl font-bold text-gray-900 mb-2">Ibadah Harian</h2>
                <div class="h-1 w-20 bg-amber-500 mx-auto rounded-full"></div>
                <p class="text-gray-500 mt-3">Persekutuan doa dan firman setiap hari.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                @forelse($jadwalHarian as $item)
                    <div class="bg-white rounded-xl shadow-md border border-amber-100 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition duration-300">
                        <div class="bg-amber-50 px-6 py-4 border-b border-amber-100">
                            <span class="inline-block bg-amber-500 text-white text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">
                                {{ $item->hari }}
                            </span>
                            <h3 class="text-xl font-bold text-gray-900">{{ $item->nama_ibadah }}</h3>
                        </div>
                        <div class="p-6 space-y-3">
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">⏰ Waktu:</span>
                                <span>{{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</span>
                            </div>
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">👤 Pendeta:</span>
                                <span class="font-medium text-amber-600">{{ $item->pendeta }}</span>
                            </div>
                            <div class="flex items-center text-gray-600 text-sm">
                                <span class="font-semibold text-gray-800 w-24">📍 Lokasi:</span>
                                <span>{{ $item->lokasi }}</span>
                            </div>
                        </div>
                    </div>
                @empty
                    <div class="col-span-full text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
                        <p class="text-gray-400 font-medium">Belum ada jadwal ibadah harian yang dipublikasikan.</p>
                    </div>
                @endforelse
            </div>
        </section>

    </main>

    <footer class="bg-gray-900 text-gray-400 py-8 text-center border-t border-gray-800">
        <p class="text-sm">&copy; {{ date('Y') }} Gereja Web. All Rights Reserved.</p>
    </footer>

</body>
</html>