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
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('nama_siswa');
            $table->string('nisn')->unique();
            $table->foreignId('id_kelas')->constrained('class_rooms')->onDelete('restrict');
            $table->string('panggilan')->nullable();
            $table->string('jenis_kelamin')->nullable();
            $table->string('tempat_lahir');
            $table->string('tanggal_lahir'); // menggunakan string untuk fleksibilitas format
            $table->string('agama')->nullable();
            $table->integer('anak_ke')->nullable();
            $table->string('nama_ayah')->nullable();
            $table->string('nama_ibu')->nullable();
            $table->text('alamat')->nullable();
            $table->string('tinggi')->nullable();
            $table->string('berat')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};