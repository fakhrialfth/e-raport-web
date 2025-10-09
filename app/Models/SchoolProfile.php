<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SchoolProfile extends Model
{
    protected $fillable = [
        'logo',
        'nama_sekolah',
        'npsn',
        'alamat_sekolah',
        'tahun_ajaran',
        'desa',
        'kecamatan',
        'kabupaten',
        'provinsi',
        'email',
        'nama_kepala_sekolah'
    ];
}
