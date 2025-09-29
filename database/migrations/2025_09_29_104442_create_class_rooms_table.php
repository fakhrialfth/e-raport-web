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
        Schema::table('class_rooms', function (Blueprint $table) {
            $table->string('nama_kelas');
            $table->string('sub_kelas');
            $table->integer('jumlah_siswa')->nullable();
            $table->foreignId('wali_kelas_id')->constrained('teachers');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('class_rooms', function (Blueprint $table) {
            $table->dropColumn(['nama_kelas', 'sub_kelas', 'jumlah_siswa', 'wali_kelas_id']);
    });
    }
};
