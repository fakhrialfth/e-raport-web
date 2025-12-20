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
            $table->foreignId('id_kelas')->constrained('class_rooms'); // kelas tidak bisa di delete jika masih ada siswa
            // $table->foreignId('id_kelas')->constrained('class_rooms')->nullOnDelete(); ==> // kalau kelas dihapus, set null
            // $table->foreignId('wali_kelas_id')->constrained('teachers')->cascadeOnDelete(); ==> // kalau kelas dihapus siswa akan terhapus
            $table->string('tinggi')->nullable();
            $table->string('berat')->nullable();
            $table->string('panggilan')->nullable();
            $table->string('nisn')->unique();
            $table->string('jenis_kelamin')->nullable();
            $table->string('tempat_lahir');
            $table->date('tanggal_lahir');
            $table->string('agama')->nullable();
            $table->integer('anak_ke')->nullable();
            $table->string('nama_ayah')->nullable();
            $table->string('nama_ibu')->nullable();
            $table->string('no_hp')->nullable();
            $table->string('pekerjaan_ayah')->nullable();
            $table->string('pekerjaan_ibu')->nullable();
            $table->text('alamat')->nullable();
            $table->text('desa')->nullable();
            $table->text('kecamatan')->nullable();
            $table->text('kabupaten')->nullable();
            $table->string('provinsi')->nullable();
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
