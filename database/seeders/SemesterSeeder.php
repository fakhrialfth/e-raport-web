<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SemesterSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::table('semesters')->insert([
            [
                'nama_semester' => 'Ganjil',
                'profile_sekolah_id' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_semester' => 'Genap',
                'profile_sekolah_id' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
