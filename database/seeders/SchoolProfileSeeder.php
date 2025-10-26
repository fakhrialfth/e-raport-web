<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SchoolProfileSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('school_profiles')->insert([
            'nama_sekolah' => '',
            'npsn' => '',
            'alamat_sekolah' => '',
            'desa' => '',
            'kecamatan' => '',
            'kabupaten' => '',
            'provinsi' => '',
            'tahun_ajaran' => '',
            'email' => '',
            'nama_kepala_sekolah' => '',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}