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
        Schema::create('sub_capaian_pembelajaran', function (Blueprint $table) {
            $table->id();
            $table->string('nama_sub_capaian');
            $table->foreignId('capaian_id')->constrained('capaian_pembelajaran')->onDelete('cascade');
            $table->timestamps();

            // Unique constraint untuk setiap capaian pembelajaran
            $table->unique(['capaian_id', 'nama_sub_capaian']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sub_capaian_pembelajaran');
    }
};