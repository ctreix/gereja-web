<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Selamat Datang di Gereja Web</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-50 text-gray-800 font-sans antialiased">

    <nav class="bg-white shadow-sm sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between h-16 items-center">
                <div class="flex-shrink-0 flex items-center">
                    <span class="text-xl font-bold text-blue-600 tracking-wide">GEREJA WEB</span>
                </div>
                <div class="flex space-x-4">
                    @if (Route::has('login'))
                        @auth
                            <a href="{{ url('/admin/dashboard') }}" class="text-sm font-medium text-gray-700 hover:text-blue-600 transition">Dashboard Admin</a>
                        @else
                            <a href="{{ route('login') }}" class="text-sm font-medium text-gray-700 hover:text-blue-600 transition">Login Admin</a>
                        @endauth
                    @endif
                </div>
            </div>
        </div>
    </nav>

    <header class="bg-blue-600 text-white py-20 text-center px-4">
        <h1 class="text-4xl sm:text-5xl font-extrabold mb-4">Selamat Datang di Rumah Tuhan</h1>
        <p class="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto">"Sebab di mana dua atau tiga orang berkumpul dalam Nama-Ku, di situ Aku ada di tengah-tengah mereka."</p>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div class="text-center mb-12">
            <h2 class="text-3xl font-bold text-gray-900 mb-2">Jadwal Ibadah Pekan Ini</h2>
            <div class="h-1 w-20 bg-blue-600 mx-auto rounded-full"></div>
            <p class="text-gray-500 mt-3">Mari bertumbuh bersama dalam iman dan persekutuan yang kudus.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            @forelse($jadwal as $item)
                <div class="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition duration-300">
                    <div class="bg-blue-50 px-6 py-4 border-b border-blue-100">
                        <span class="inline-block bg-blue-600 text-white text-xs px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider mb-2">
                            {{ $item->hari }}
                        </span>
                        <h3 class="text-xl font-bold text-gray-900">{{ $item->nama_ibadah }}</h3>
                    </div>
                    <div class="p-6 space-y-3">
                        <div class="flex items-center text-gray-600 text-sm">
                            <span class="font-semibold text-gray-800 w-24">Waktu:</span>
                            <span>{{ \Carbon\Carbon::parse($item->jam_mulai)->format('H:i') }} WIB</span>
                        </div>
                        <div class="flex items-center text-gray-600 text-sm">
                            <span class="font-semibold text-gray-800 w-24">Pembicara:</span>
                            <span class="font-medium text-blue-600">{{ $item->pendeta }}</span>
                        </div>
                        <div class="flex items-center text-gray-600 text-sm">
                            <span class="font-semibold text-gray-800 w-24">Lokasi:</span>
                            <span>{{ $item->lokasi }}</span>
                        </div>
                    </div>
                </div>
            @empty
                <div class="col-span-full text-center py-12 bg-white rounded-xl shadow-sm border border-gray-150">
                    <p class="text-gray-500 font-medium">Belum ada jadwal ibadah yang dipublikasikan untuk pekan ini.</p>
                </div>
            @endforelse
        </div>
    </main>

    <footer class="bg-gray-900 text-gray-400 py-8 text-center border-t border-gray-800">
        <p class="text-sm">&copy; {{ date('Y') }} Gereja Web. All Rights Reserved.</p>
    </footer>

</body>
</html>