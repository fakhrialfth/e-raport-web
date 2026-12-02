<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambah status siswa (aktif / lulus) dan tanggal lulus.
     */
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('status')->default('aktif')->after('school_id');
            $table->date('tanggal_lulus')->nullable()->after('status');
            $table->index(['school_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropIndex(['school_id', 'status']);
            $table->dropColumn(['status', 'tanggal_lulus']);
        });
    }
};
