<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Unique index (nama) — tidak boleh ada dua bidang dengan nama yang sama.
     */
    public function up(): void
    {
        Schema::table('bidangs', function (Blueprint $table) {
            $table->unique('nama');
        });
    }

    public function down(): void
    {
        Schema::table('bidangs', function (Blueprint $table) {
            $table->dropUnique(['nama']);
        });
    }
};
