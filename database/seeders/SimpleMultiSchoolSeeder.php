<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\School;
use App\Models\User;

class SimpleMultiSchoolSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Hapus data yang mungkin sudah ada untuk avoid duplicates
        User::where('email', 'admin@tknusantara.sch.id')->delete();
        User::where('email', 'admin@tkcerias.sch.id')->delete();
        School::where('npsn', '20123456')->delete();
        School::where('npsn', '20765432')->delete();

        // Buat Sekolah 1: TK Nusantara
        $school1 = School::create([
            'nama_sekolah' => 'TK Nusantara',
            'npsn' => '20123456',
            'alamat_sekolah' => 'Jl. Pendidikan No. 123',
            'desa' => 'Menteng',
            'kecamatan' => 'Menteng',
            'kabupaten' => 'Jakarta Pusat',
            'provinsi' => 'DKI Jakarta',
            'kode_pos' => '10310',
            'email' => 'info@tknusantara.sch.id',
            'nama_kepala_sekolah' => 'Siti Aminah, S.Pd',
            'nip' => '198501012010012001',
            'nuptk' => '1234567890123456',
            'tahun_ajaran' => '2024/2025',
            'is_active' => true,
        ]);

        // Buat admin untuk Sekolah 1
        User::create([
            'name' => 'Admin TK Nusantara',
            'email' => 'admin@tknusantara.sch.id',
            'password' => Hash::make('password123'), // Password: password123
            'role' => 'admin',
            'school_id' => $school1->id,
            'email_verified_at' => now(),
        ]);

        // Buat Sekolah 2: TK Ceria Cerdas
        $school2 = School::create([
            'nama_sekolah' => 'TK Ceria Cerdas',
            'npsn' => '20765432',
            'alamat_sekolah' => 'Jl. Cerdas No. 456',
            'desa' => 'Kemang',
            'kecamatan' => 'Kemang',
            'kabupaten' => 'Jakarta Selatan',
            'provinsi' => 'DKI Jakarta',
            'kode_pos' => '12730',
            'email' => 'info@tkcerias.sch.id',
            'nama_kepala_sekolah' => 'Budi Santoso, S.Pd',
            'nip' => '197805152008011001',
            'nuptk' => '9876543210987654',
            'tahun_ajaran' => '2024/2025',
            'is_active' => true,
        ]);

        // Buat admin untuk Sekolah 2
        User::create([
            'name' => 'Admin TK Ceria Cerdas',
            'email' => 'admin@tkcerias.sch.id',
            'password' => Hash::make('password123'), // Password: password123
            'role' => 'admin',
            'school_id' => $school2->id,
            'email_verified_at' => now(),
        ]);

        $this->command->info('✅ Berhasil membuat data multi sekolah!');
        $this->command->info('');
        $this->command->info('📋 Data Login Admin:');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('🏫 TK Nusantara:');
        $this->command->info('   Email: admin@tknusantara.sch.id');
        $this->command->info('   Password: password123');
        $this->command->info('');
        $this->command->info('🏫 TK Ceria Cerdas:');
        $this->command->info('   Email: admin@tkcerias.sch.id');
        $this->command->info('   Password: password123');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('');
        $this->command->info('💡 Cara testing:');
        $this->command->info('   1. Login dengan admin@tknusantara.sch.id → Data TK Nusantara');
        $this->command->info('   2. Logout, login dengan admin@tkcerias.sch.id → Data TK Ceria Cerdas');
    }
}