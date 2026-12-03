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
        User::where('email', 'admin@tk.sch.id')->delete();

        // Buat TK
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

        // Buat admin untuk TK
        User::create([
            'name' => 'Admin TK',
            'email' => 'admin@tk.sch.id',
            'password' => Hash::make('passwordadmin123'),
            'role' => 'admin',
            'school_id' => $school1->id,
            'email_verified_at' => now(),
        ]);
    }
}