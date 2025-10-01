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
        Schema::table('teachers', function (Blueprint $table) {
            // ubah nip & nuptk jadi nullable
            $table->string('nip')->nullable()->change();
            $table->string('nuptk')->nullable()->change();

            // hapus kolom yang tidak dipakai
            $table->dropColumn([
                'mapel',
                'agama',
                'status_perkawinan',
                'pendidikan_terakhir',
                'jenis_kelamin'
            ]);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teachers', function (Blueprint $table) {
            // rollback: kembalikan nip & nuptk jadi NOT NULL
            $table->string('nip')->nullable(false)->change();
            $table->string('nuptk')->nullable(false)->change();

            // rollback: tambahkan kembali kolom yang dihapus
            $table->string('mapel')->nullable();
            $table->string('agama')->nullable();
            $table->string('status_perkawinan')->nullable();
            $table->string('pendidikan_terakhir')->nullable();
            $table->string('jenis_kelamin')->nullable();
        });
    }
};
