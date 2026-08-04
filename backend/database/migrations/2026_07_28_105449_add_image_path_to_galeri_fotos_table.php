<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Guard hasColumn — kolom image_path juga ditambahkan oleh
        // migrate_images_to_file_storage (2026_07_24); pada DB baru jangan dobel.
        Schema::table('galeri_fotos', function (Blueprint $table) {
            if (!Schema::hasColumn('galeri_fotos', 'image_path')) {
                $table->string('image_path')->nullable()->after('data_url');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('galeri_fotos', function (Blueprint $table) {
            if (Schema::hasColumn('galeri_fotos', 'image_path')) {
                $table->dropColumn('image_path');
            }
        });
    }
};
