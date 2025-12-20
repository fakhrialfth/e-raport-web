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
        // Add school_id to users table
        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to students table
        Schema::table('students', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to teachers table
        Schema::table('teachers', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to class_rooms table
        Schema::table('class_rooms', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to capaian_pembelajaran table
        Schema::table('capaian_pembelajaran', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to sub_capaian_pembelajaran table
        Schema::table('sub_capaian_pembelajaran', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to nilai_siswas table
        Schema::table('nilai_siswas', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to kehadirans table
        Schema::table('kehadirans', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to catatan_siswas table
        Schema::table('catatan_siswas', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to foto_kegiatan_siswa table
        Schema::table('foto_kegiatan_siswa', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });

        // Add school_id to raport_template_settings table
        Schema::table('raport_template_settings', function (Blueprint $table) {
            $table->foreignId('school_id')->nullable()->after('id')->constrained('school_profiles')->onDelete('cascade');
            $table->index('school_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop school_id columns and their constraints
        Schema::table('raport_template_settings', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('foto_kegiatan_siswa', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('catatan_siswas', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('kehadirans', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('nilai_siswas', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('sub_capaian_pembelajaran', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('capaian_pembelajaran', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('class_rooms', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('teachers', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('students', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['school_id']);
            $table->dropColumn('school_id');
        });
    }
};