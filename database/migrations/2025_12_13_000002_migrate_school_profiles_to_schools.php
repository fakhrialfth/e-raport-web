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
        // Rename table from school_profiles to schools
        Schema::rename('school_profiles', 'schools');

        // Modify the table to prepare for multiple schools
        Schema::table('schools', function (Blueprint $table) {
            // Drop unique constraint from npsn to allow duplicate across different schools
            $table->dropUnique('school_profiles_npsn_unique');

            // Add default school_id column for future use
            $table->boolean('is_active')->default(true)->after('provinsi');

            // Add index for better query performance
            $table->index(['is_active']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Reverse the changes
        Schema::table('schools', function (Blueprint $table) {
            $table->dropIndex(['is_active']);
            $table->dropColumn('is_active');

            // Add back the unique constraint
            $table->unique('npsn');
        });

        // Rename back to school_profiles
        Schema::rename('schools', 'school_profiles');
    }
};