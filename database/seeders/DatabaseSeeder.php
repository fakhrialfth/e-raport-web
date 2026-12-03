<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->command->info('🌱 Starting database seeding...');

        // 1. Basic data (Semester)
        $this->call([
            SemesterSeeder::class,
        ]);

        // 2. Schools and Admins untuk testing multi sekolah
        $this->call(SimpleMultiSchoolSeeder::class);

        $this->command->info('✅ Database seeding completed!');
        $this->command->info('');
        $this->displayLoginInfo();
    }

    /**
     * Display login information
     */
    private function displayLoginInfo(): void
    {
        $this->command->info('📋 Login Information:');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        $schools = DB::table('schools')->get();

        foreach ($schools as $school) {
            $admin = DB::table('users')
                ->where('school_id', $school->id)
                ->where('role', 'admin')
                ->first();

            if ($admin) {
                $this->command->info('🏫 ' . $school->nama_sekolah);
                $this->command->info('   Email: ' . $admin->email);
                $this->command->info('   Password: passwordadmin123');
                $this->command->info('');
            }
        }

        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('');
        $this->command->info('💡 Tips: Gunakan salah satu akun di atas untuk testing');
    }
}
