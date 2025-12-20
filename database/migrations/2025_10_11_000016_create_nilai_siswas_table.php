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
        Schema::create('nilai_siswas', function (Blueprint $table) {
            $table->id();

            // Relasi ke siswa
            $table->foreignId('student_id')
                ->constrained('students')
                ->onDelete('cascade');

            // Relasi ke sub capaian pembelajaran
            $table->foreignId('sub_capaian_id')
                ->constrained('sub_capaian_pembelajaran')
                ->onDelete('cascade');

            // Relasi ke semester
            $table->foreignId('semester_id')
                ->constrained('semesters')
                ->onDelete('cascade');

            // Relasi ke kelas
            $table->foreignId('kelas_id')
                ->constrained('class_rooms')
                ->onDelete('cascade');

            // Status capaian baru
            $table->enum('status_capaian', [
                'tercapai',
                'perlu_ditingkatkan_guru',
                'perlu_ditingkatkan_orangtua'
            ])->nullable();

            $table->timestamps();

            // Unik per siswa + sub capaian
            $table->unique(['student_id', 'sub_capaian_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('nilai_siswas');
    }
};
