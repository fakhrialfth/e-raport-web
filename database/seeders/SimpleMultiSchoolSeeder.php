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
        User::where('email', 'admin@tkdoabangsa2.sch.id')->delete();
        User::where('email', 'admin@tkdoabangsa3.sch.id')->delete();

        // Buat Sekolah 1: TK Doa Bangsa 2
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

        // Buat admin untuk TK Doa Bangsa 2
        User::create([
            'name' => 'TK Doa Bangsa 2',
            'email' => 'admin@tkdoabangsa2.sch.id',
            'password' => Hash::make('passwordadmin123'),
            'role' => 'admin',
            'school_id' => $school1->id,
            'email_verified_at' => now(),
        ]);

        // Buat Sekolah 2: TK Doa Bangsa 3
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

        // Buat admin untuk TK Doa Bangsa 3
        User::create([
            'name' => 'TK Doa Bangsa 3',
            'email' => 'admin@tkdoabangsa3.sch.id',
            'password' => Hash::make('passwordadmin123'),
            'role' => 'admin',
            'school_id' => $school2->id,
            'email_verified_at' => now(),
        ]);
    }
}