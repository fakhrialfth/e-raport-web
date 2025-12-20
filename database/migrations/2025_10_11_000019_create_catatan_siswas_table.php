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
        Schema::create('catatan_siswas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->onDelete('cascade');
            $table->foreignId('semester_id')->constrained('semesters')->onDelete('cascade');
            $table->foreignId('kelas_id')->constrained('class_rooms')->onDelete('cascade');
            $table->text('catatan')->nullable();
            $table->foreignId('guru_id')->nullable()->constrained('teachers')->onDelete('set null');
            $table->timestamps();

            // Index untuk query yang lebih cepat
            $table->unique(['student_id', 'semester_id', 'kelas_id'], 'unique_catatan_per_siswa_semester_kelas');
            $table->index(['semester_id', 'kelas_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('catatan_siswas');
    }
};
