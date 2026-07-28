<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengaturan_websites', function (Blueprint $table) {
            $table->id();
            $table->string('nama_gereja')->default('DSCM Batu');
            $table->string('logo')->nullable();
            $table->string('hero_image')->nullable();
            $table->text('tentang_gereja')->nullable();
            $table->string('alamat')->nullable();
            $table->string('google_maps')->nullable();
            $table->string('nomor_telepon')->nullable();
            $table->string('email')->nullable();
            $table->string('instagram')->nullable();
            $table->string('facebook')->nullable();
            $table->string('youtube')->nullable();
            $table->string('whatsapp')->nullable();
            $table->string('jam_ibadah_sesi1')->nullable();
            $table->string('jam_ibadah_sesi2')->nullable();
            $table->string('lokasi_ibadah')->nullable();
            $table->string('tahun_berdiri')->nullable();
            $table->string('jumlah_jemaat')->nullable();
            $table->string('jumlah_komisi')->nullable();
            $table->text('deskripsi_singkat')->nullable();
            $table->timestamps();
        });

        // Insert default row
        DB::table('pengaturan_websites')->insert([
            'nama_gereja'      => 'DSCM Batu',
            'tentang_gereja'   => 'Gereja DSCM Batu adalah persekutuan orang-orang percaya yang rindu mengalami kehadiran Tuhan Yesus Kristus secara nyata dalam kehidupan sehari-hari, keluarga, dan pekerjaan.',
            'alamat'           => 'Jl. Raya Batu No. 123, Kota Batu, Jawa Timur 65314',
            'google_maps'      => 'https://maps.google.com/?q=Jl.+Raya+Batu+No.+123+Kota+Batu',
            'nomor_telepon'    => '+62 812-3456-7890',
            'email'            => 'info@gerejadscmbatu.org',
            'instagram'        => '#',
            'facebook'         => '#',
            'youtube'          => '#',
            'whatsapp'         => '#',
            'jam_ibadah_sesi1' => '08.00 WIB',
            'jam_ibadah_sesi2' => '17.00 WIB',
            'lokasi_ibadah'    => 'Sanctuary Utama, Lantai 2',
            'tahun_berdiri'    => '1998',
            'jumlah_jemaat'    => '1.000+',
            'jumlah_komisi'    => '6',
            'deskripsi_singkat' => 'Rumah rohani bagi setiap pribadi dan keluarga untuk berakar, bertumbuh, dan berdampak bagi Kota Batu.',
            'created_at'       => now(),
            'updated_at'       => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan_websites');
    }
};
