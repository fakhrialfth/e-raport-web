<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $fillable = [
        'id',
        'nama_siswa',
        'id_kelas',
        'tinggi',
        'berat',
        'panggilan',
        'nisn',
        'jenis_kelamin',
        'tempat_lahir',
        'tanggal_lahir',
        'agama',
        'anak_ke',
        'nama_ayah',
        'nama_ibu',
        'alamat',
    ];

    public function classRoom()
    {
        return $this->belongsTo(ClassRoom::class, 'id_kelas', 'id'); // => sama saja denga menambhakna 'id' atau tidak karena default foreign key nya pasti 'id'
    }
    
}
