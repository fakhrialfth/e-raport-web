<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\ClassRoom;

class Teacher extends Model
{
    protected $fillable = [
        'fhoto',
        'nama_guru',
        'nip',
        'nuptk',
        'email',
        'no_telp',
        'alamat',
        'mapel',
        'tanggal_lahir',
        'tempat_lahir',
        'jenis_kelamin',
        'agama',
        'status_perkawinan',
        'pendidikan_terakhir'
    ];


    public function classRooms()
    {
        return $this->hasMany(ClassRoom::class, 'wali_kelas_id'); // Guru bisa beberapa kelas
        // return $this->hasOne(ClassRoom::class, 'wali_kelas_id');  ==> // Guru hanya bisa satu kelas
    }
}
