<?php

namespace App\Http\Controllers;

use App\Models\Berita;
use App\Models\Bidang;
use App\Models\GaleriAlbum;
use App\Models\JadwalIbadah;
use App\Models\Komisi;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/**
 * Statistik pengunjung website publik (revisi klien 2026-10-29).
 *
 * Dihitung sendiri — tanpa layanan pihak ketiga & tanpa cookie. Pengunjung
 * dikenali dengan hash harian (lihat migrasi create_kunjungan_table), jadi
 * "pengunjung" = pengunjung unik per hari.
 */
class KunjunganController extends Controller
{
    private const ZONA = 'Asia/Jakarta';

    /** User agent bot/crawler/preview link — tidak dihitung. */
    private const POLA_BOT = '/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|headless|lighthouse|curl|wget|python|httpclient/i';

    /** Label halaman statis untuk daftar "halaman populer". */
    private const LABEL_HALAMAN = [
        '/'                 => 'Beranda',
        '/jadwal'           => 'Jadwal Ibadah',
        '/berita'           => 'Berita',
        '/komisi'           => 'Komisi',
        '/bidang'           => 'Bidang',
        '/pengurus'         => 'Staff',
        '/galeri'           => 'Galeri',
        '/laporan-keuangan' => 'Laporan Keuangan',
    ];

    /**
     * POST /api/kunjungan — dipanggil web publik setiap pindah halaman.
     * Body JSON {"path": "/berita/12"} (dikirim sebagai text/plain agar
     * browser tidak perlu preflight CORS). Selalu 204 — pencatatan tidak
     * boleh mengganggu pengunjung.
     */
    public function catat(Request $request): Response
    {
        $ua = (string) $request->userAgent();
        if ($ua === '' || preg_match(self::POLA_BOT, $ua)) {
            return response()->noContent();
        }

        $data = json_decode($request->getContent(), true);
        $path = $this->normalisasiPath(is_array($data) ? ($data['path'] ?? null) : null);
        if ($path === null) {
            return response()->noContent();
        }

        $tanggal = CarbonImmutable::now(self::ZONA)->toDateString();
        $visitor = hash('sha256', $tanggal . '|' . $this->ipPengunjung($request) . '|' . $ua . '|' . config('app.key'));

        DB::table('kunjungan')->upsert(
            [['tanggal' => $tanggal, 'path' => $path, 'visitor' => $visitor, 'hits' => 1]],
            ['tanggal', 'path', 'visitor'],
            ['hits' => DB::raw('hits + 1')],
        );

        return response()->noContent();
    }

    /**
     * GET /api/admin/statistik-pengunjung — ringkasan untuk Dashboard admin.
     */
    public function statistik(): JsonResponse
    {
        $hariIni    = CarbonImmutable::now(self::ZONA)->startOfDay();
        $awal30     = $hariIni->subDays(29);
        $awalBulan  = $hariIni->startOfMonth();

        $grafik = $this->perHari($awal30, $hariIni);

        $populer = DB::table('kunjungan')
            ->select('path', DB::raw('SUM(hits) as tayangan'))
            ->where('tanggal', '>=', $awal30->toDateString())
            ->groupBy('path')
            ->orderByDesc('tayangan')
            ->limit(5)
            ->get();

        return response()->json([
            'hari_ini'          => $this->jumlahPengunjung($hariIni->toDateString()),
            'bulan_ini'         => $this->jumlahPengunjung($awalBulan->toDateString()),
            'total'             => $this->jumlahPengunjung(null),
            'tayangan_bulan_ini' => (int) DB::table('kunjungan')->where('tanggal', '>=', $awalBulan->toDateString())->sum('hits'),
            'grafik_30_hari'    => $grafik,
            'halaman_populer'   => $populer->map(fn ($r) => [
                'path'       => $r->path,
                'label'      => $this->labelHalaman($r->path),
                'tayangan'   => (int) $r->tayangan,
            ])->values(),
        ]);
    }

    /**
     * GET /api/admin/statistik-pengunjung/rekap?dari=YYYY-MM-DD&sampai=YYYY-MM-DD
     * Rekap rentang tanggal (revisi klien 2026-10-30) — ditampilkan di
     * Dashboard & diunduh sebagai Excel oleh frontend. Maks 366 hari.
     */
    public function rekap(Request $request): JsonResponse
    {
        $data = $request->validate([
            'dari'   => ['required', 'date_format:Y-m-d'],
            'sampai' => ['required', 'date_format:Y-m-d', 'after_or_equal:dari'],
        ], [
            'dari.required'         => 'Tanggal awal wajib diisi.',
            'sampai.required'       => 'Tanggal akhir wajib diisi.',
            'sampai.after_or_equal' => 'Tanggal akhir tidak boleh sebelum tanggal awal.',
        ]);

        $dari   = CarbonImmutable::createFromFormat('Y-m-d', $data['dari'], self::ZONA)->startOfDay();
        $sampai = CarbonImmutable::createFromFormat('Y-m-d', $data['sampai'], self::ZONA)->startOfDay();
        if ($dari->diffInDays($sampai) > 365) {
            return response()->json([
                'message' => 'Rentang maksimal 1 tahun.',
                'errors'  => ['sampai' => ['Rentang maksimal 1 tahun.']],
            ], 422);
        }

        $rentang = fn ($q) => $q->whereBetween('tanggal', [$dari->toDateString(), $sampai->toDateString()]);

        // Per halaman: pengunjung = pasangan (tanggal, visitor) unik — via subquery
        // agar portable (SQLite tidak mendukung COUNT(DISTINCT a, b)).
        $perPengunjung = $rentang(DB::table('kunjungan'))
            ->select('path', 'tanggal', 'visitor', DB::raw('SUM(hits) as hits'))
            ->groupBy('path', 'tanggal', 'visitor');
        $perHalaman = DB::query()->fromSub($perPengunjung, 'k')
            ->select('path', DB::raw('COUNT(*) as pengunjung'), DB::raw('SUM(hits) as tayangan'))
            ->groupBy('path')
            ->orderByDesc('tayangan')
            ->get();

        $perHari = $this->perHari($dari, $sampai);
        $totalPengunjung = array_sum(array_column($perHari, 'pengunjung'));

        return response()->json([
            'dari'    => $dari->toDateString(),
            'sampai'  => $sampai->toDateString(),
            'ringkasan' => [
                'pengunjung'      => $totalPengunjung,
                'tayangan'        => (int) $rentang(DB::table('kunjungan'))->sum('hits'),
                'jumlah_hari'     => count($perHari),
                'rata_rata_harian' => round($totalPengunjung / max(1, count($perHari)), 1),
            ],
            'per_hari'    => $perHari,
            'per_halaman' => $perHalaman->map(fn ($r) => [
                'path'       => $r->path,
                'label'      => $this->labelHalaman($r->path),
                'pengunjung' => (int) $r->pengunjung,
                'tayangan'   => (int) $r->tayangan,
            ])->values(),
        ]);
    }

    /**
     * Pengunjung & tayangan per tanggal dalam rentang — hari tanpa kunjungan
     * tetap muncul dengan nilai 0.
     *
     * @return array<int, array{tanggal: string, pengunjung: int, tayangan: int}>
     */
    private function perHari(CarbonImmutable $dari, CarbonImmutable $sampai): array
    {
        $baris = DB::table('kunjungan')
            ->select('tanggal', DB::raw('COUNT(DISTINCT visitor) as pengunjung'), DB::raw('SUM(hits) as tayangan'))
            ->whereBetween('tanggal', [$dari->toDateString(), $sampai->toDateString()])
            ->groupBy('tanggal')
            ->get()
            ->keyBy(fn ($r) => substr((string) $r->tanggal, 0, 10));

        $hasil = [];
        for ($d = $dari; $d <= $sampai; $d = $d->addDay()) {
            $r = $baris->get($d->toDateString());
            $hasil[] = [
                'tanggal'    => $d->toDateString(),
                'pengunjung' => (int) ($r->pengunjung ?? 0),
                'tayangan'   => (int) ($r->tayangan ?? 0),
            ];
        }

        return $hasil;
    }

    /**
     * IP pengunjung asli. Di hosting ber-CDN, $request->ip() bisa berupa IP
     * CDN (sama untuk semua orang) → ambil dari header proxy bila ada. Header
     * bisa dipalsukan, tapi dampaknya hanya pada angka statistik ini.
     */
    private function ipPengunjung(Request $request): string
    {
        foreach (['CF-Connecting-IP', 'X-Real-IP', 'X-Forwarded-For'] as $header) {
            $ip = trim(explode(',', (string) $request->header($header))[0]);
            if (filter_var($ip, FILTER_VALIDATE_IP)) {
                return $ip;
            }
        }

        return (string) $request->ip();
    }

    /** Jumlah pengunjung unik-per-hari sejak $sejak (null = sepanjang waktu). */
    private function jumlahPengunjung(?string $sejak): int
    {
        $q = DB::table('kunjungan')->select('tanggal', 'visitor')->distinct();
        if ($sejak !== null) {
            $q->where('tanggal', '>=', $sejak);
        }

        return DB::query()->fromSub($q, 'k')->count();
    }

    /**
     * Hanya path halaman publik yang dikenal (mis. "/", "/berita", "/berita/12").
     * Query string & slash akhir dibuang; path asing diabaikan (null).
     */
    private function normalisasiPath(mixed $path): ?string
    {
        if (!is_string($path)) {
            return null;
        }

        $path = strtolower(strtok($path, '?#') ?: '');
        $path = $path === '/' ? '/' : rtrim($path, '/');

        if (isset(self::LABEL_HALAMAN[$path])) {
            return $path;
        }

        return preg_match('#^/(berita|komisi|bidang|galeri|jadwal)/\d{1,10}$#', $path) ? $path : null;
    }

    /** Label ramah untuk path — halaman detail memakai judul kontennya. */
    private function labelHalaman(string $path): string
    {
        if (isset(self::LABEL_HALAMAN[$path])) {
            return self::LABEL_HALAMAN[$path];
        }

        [, $jenis, $id] = explode('/', $path);
        $judul = match ($jenis) {
            'berita' => Berita::whereKey($id)->value('judul'),
            'komisi' => Komisi::whereKey($id)->value('nama'),
            'bidang' => Bidang::whereKey($id)->value('nama'),
            'galeri' => GaleriAlbum::whereKey($id)->value('judul'),
            'jadwal' => JadwalIbadah::whereKey($id)->value('nama_ibadah'),
            default  => null,
        };

        $induk = self::LABEL_HALAMAN['/' . $jenis] ?? ucfirst($jenis);

        return $judul ? "{$induk}: {$judul}" : "{$induk} (sudah dihapus)";
    }
}
