<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class NilaiSiswa extends Model
{
    use HasFactory;

    protected $table = 'nilai_siswas';

    protected $fillable = [
        'student_id',
        'sub_capaian_id',
        'semester_id',
        'kelas_id',
        'status_capaian',
        'school_id',
    ];

    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    public function subCapaian()
    {
        return $this->belongsTo(SubCapaianPembelajaran::class, 'sub_capaian_id');
    }

    public function semester()
    {
        return $this->belongsTo(Semester::class);
    }

    public function classRoom()
    {
        return $this->belongsTo(ClassRoom::class, 'kelas_id');
    }

    public function school()
    {
        return $this->belongsTo(School::class);
    }
}
