<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Ubah default role dari 'member' ke 'admin'.
     * Sistem sekarang hanya menggunakan Guest + Admin.
     *
     * Dipakai Schema::table()->change() (bukan raw SQL MySQL) agar portable
     * dan tetap berjalan di test DB sqlite (:memory:).
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 255)->default('admin')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 255)->default('member')->change();
        });
    }
};
