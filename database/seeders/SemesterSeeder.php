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
        // Semester tidak perlu school_id, ini data global
        DB::table('semesters')->insert([
            [
                'nama_semester' => 'Ganjil',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_semester' => 'Genap',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        $this->command->info('✅ Semesters created: Ganjil, Genap');
    }
}
