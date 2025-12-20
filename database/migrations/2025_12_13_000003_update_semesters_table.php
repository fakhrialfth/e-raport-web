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
        // Drop foreign key constraint
        Schema::table('semesters', function (Blueprint $table) {
            $table->dropForeign(['profile_sekolah_id']);
        });

        // Drop the column
        Schema::table('semesters', function (Blueprint $table) {
            $table->dropColumn('profile_sekolah_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Add the column back
        Schema::table('semesters', function (Blueprint $table) {
            $table->foreignId('profile_sekolah_id')
                  ->nullable()
                  ->constrained('school_profiles')
                  ->onDelete('cascade');
        });
    }
};