<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('komisis', function (Blueprint $table) {
            if (!Schema::hasColumn('komisis', 'status')) {
                $table->enum('status', ['draft', 'publish'])->default('publish')->after('profil');
            }
        });
    }

    public function down(): void
    {
        Schema::table('komisis', function (Blueprint $table) {
            if (Schema::hasColumn('komisis', 'status')) {
                $table->dropColumn('status');
            }
        });
    }
};
