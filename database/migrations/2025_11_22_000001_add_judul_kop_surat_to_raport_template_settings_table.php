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
        Schema::table('raport_template_settings', function (Blueprint $table) {
            $table->string('judul_kop_surat')->nullable()->after('logo_kop_kanan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('raport_template_settings', function (Blueprint $table) {
            $table->dropColumn('judul_kop_surat');
        });
    }
};