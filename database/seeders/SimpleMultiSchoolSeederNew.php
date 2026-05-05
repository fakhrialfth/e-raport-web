<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\School;
use App\Models\User;

class SimpleMultiSchoolSeederNew extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $schools = [
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
            [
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
            ],
        ];

        $admins = [
            ['email' => 'admin@tknasional1.sch.id', 'password' => 'admin123tk1', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional2.sch.id', 'password' => 'admin123tk2', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional3.sch.id', 'password' => 'admin123tk3', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional4.sch.id', 'password' => 'admin123tk4', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional5.sch.id', 'password' => 'admin123tk5', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional6.sch.id', 'password' => 'admin123tk6', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional7.sch.id', 'password' => 'admin123tk7', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional8.sch.id', 'password' => 'admin123tk8', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional9.sch.id', 'password' => 'admin123tk9', 'name' => 'Admin TK'],
            ['email' => 'admin@tknasional10.sch.id', 'password' => 'admin123tk10', 'name' => 'Admin TK'],
        ];

        foreach ($schools as $index => $schoolData) {
            // Hapus user admin yang mungkin sudah ada
            User::where('email', $admins[$index]['email'])->delete();

            // Buat sekolah
            $school = School::create(array_merge($schoolData));

            // Buat admin untuk sekolah tersebut
            User::create([
                'name' => $admins[$index]['name'],
                'email' => $admins[$index]['email'],
                'password' => Hash::make($admins[$index]['password']),
                'role' => 'admin',
                'school_id' => $school->id,
                'email_verified_at' => now(),
            ]);
        }
    }
}