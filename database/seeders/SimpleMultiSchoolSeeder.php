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
            'nama_sekolah' => '',
            'npsn' => '',
            'alamat_sekolah' => '',
            'desa' => '',
            'kecamatan' => '',
            'kabupaten' => '',
            'provinsi' => '',
            'kode_pos' => '',
            'email' => '',
            'nama_kepala_sekolah' => '',
            'nip' => '',
            'nuptk' => '',
            'tahun_ajaran' => '',
            'is_active' => true,
        ]);

        // Buat admin untuk Sekolah 1
        User::create([
            'name' => 'Admin TK 1',
            'email' => 'admin@tk1.sch.id',
            'password' => Hash::make('passwordadmin123'), // Password: password123
            'role' => 'admin',
            'school_id' => $school1->id,
            'email_verified_at' => now(),
        ]);

        // Buat Sekolah 2: TK Ceria Cerdas
        $school2 = School::create([
            'nama_sekolah' => '',
            'npsn' => '',
            'alamat_sekolah' => '',
            'desa' => '',
            'kecamatan' => '',
            'kabupaten' => '',
            'provinsi' => '',
            'kode_pos' => '',
            'email' => '',
            'nama_kepala_sekolah' => '',
            'nip' => '',
            'nuptk' => '',
            'tahun_ajaran' => '',
            'is_active' => true,
        ]);

        // Buat admin untuk Sekolah 2
        User::create([
            'name' => 'Admin TK 2',
            'email' => 'admin@tk2.sch.id',
            'password' => Hash::make('passwordadmin123'), // Password: password123
            'role' => 'admin',
            'school_id' => $school2->id,
            'email_verified_at' => now(),
        ]);

        $this->command->info('✅ Berhasil membuat data multi sekolah!');
        $this->command->info('');
        $this->command->info('📋 Data Login Admin:');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('🏫 TK 1:');
        $this->command->info('   Email: admin@tk1.sch.id');
        $this->command->info('   Password: passwordadmin123');
        $this->command->info('');
        $this->command->info('🏫 TK 2:');
        $this->command->info('   Email: admin@tk2.sch.id');
        $this->command->info('   Password: passwordadmin123');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('');
        $this->command->info('💡 Cara testing:');
        $this->command->info('   1. Login dengan admin@tk1.sch.id → Data TK 1');
        $this->command->info('   2. Logout, login dengan admin@tk2.sch.id → Data TK 2');
    }
}