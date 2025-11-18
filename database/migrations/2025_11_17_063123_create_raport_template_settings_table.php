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
        Schema::create('raport_template_settings', function (Blueprint $table) {
            $table->id();
            $table->string('logo_biodata_sekolah')->nullable();
            $table->string('logo_kop_kiri')->nullable();
            $table->string('logo_kop_kanan')->nullable();
            $table->date('tanggal_penandatanganan')->nullable();
            $table->boolean('menggunakan_template_background')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('raport_template_settings');
    }
};
