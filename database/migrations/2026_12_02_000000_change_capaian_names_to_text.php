<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * nama_capaian & nama_sub_capaian sebelumnya VARCHAR(255): di MySQL teks > 255 karakter
 * ditolak ("Data too long"), padahal validasi mengizinkan 1000 karakter. Kolom diubah ke TEXT.
 *
 * MySQL tidak bisa membuat unique index penuh pada kolom TEXT, sehingga unique index
 * yang memuat kolom tsb dihapus; keunikan dijaga lewat validasi di aplikasi.
 * Index biasa untuk foreign key (semester_id, capaian_id) dibuat lebih dulu karena di MySQL
 * foreign key tsb bisa saja memakai unique index itu sebagai index pendukungnya.
 */
return new class extends Migration
{
    public function up(): void
    {
        // capaian_pembelajaran.nama_capaian
        if (!Schema::hasIndex('capaian_pembelajaran', 'capaian_pembelajaran_semester_id_index')) {
            Schema::table('capaian_pembelajaran', fn (Blueprint $table) => $table->index('semester_id'));
        }
        if (Schema::hasIndex('capaian_pembelajaran', ['semester_id', 'kelas_id', 'nama_capaian'], 'unique')) {
            Schema::table('capaian_pembelajaran', fn (Blueprint $table) => $table->dropUnique(['semester_id', 'kelas_id', 'nama_capaian']));
        }
        Schema::table('capaian_pembelajaran', fn (Blueprint $table) => $table->text('nama_capaian')->change());

        // sub_capaian_pembelajaran.nama_sub_capaian
        if (!Schema::hasIndex('sub_capaian_pembelajaran', 'sub_capaian_pembelajaran_capaian_id_index')) {
            Schema::table('sub_capaian_pembelajaran', fn (Blueprint $table) => $table->index('capaian_id'));
        }
        if (Schema::hasIndex('sub_capaian_pembelajaran', ['capaian_id', 'nama_sub_capaian'], 'unique')) {
            Schema::table('sub_capaian_pembelajaran', fn (Blueprint $table) => $table->dropUnique(['capaian_id', 'nama_sub_capaian']));
        }
        Schema::table('sub_capaian_pembelajaran', fn (Blueprint $table) => $table->text('nama_sub_capaian')->change());
    }

    public function down(): void
    {
        // Catatan: data yang lebih dari 255 karakter akan gagal / terpotong saat rollback.
        Schema::table('sub_capaian_pembelajaran', function (Blueprint $table) {
            $table->string('nama_sub_capaian')->change();
            $table->unique(['capaian_id', 'nama_sub_capaian']);
        });

        Schema::table('capaian_pembelajaran', function (Blueprint $table) {
            $table->string('nama_capaian')->change();
            $table->unique(['semester_id', 'kelas_id', 'nama_capaian']);
        });
    }
};
