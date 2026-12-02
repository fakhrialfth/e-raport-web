<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use App\Models\Teacher;


class ClassRoom extends Model
{
    protected $fillable = [
        'nama_kelas',
        'sub_kelas',
        'jumlah_siswa',
        'wali_kelas_id',
        'guru_pendamping_id',
        'school_id',
    ];

    public function school()
    {
        return $this->belongsTo(School::class);
    }

    public function waliKelas()
    {
        return $this->belongsTo(Teacher::class, 'wali_kelas_id');
    }

    public function guruPendamping()
    {
        return $this->belongsTo(Teacher::class, 'guru_pendamping_id');
    }

    public function students()
    {
        return $this->hasMany(Student::class, 'id_kelas', 'id');
    }

    /**
     * Siswa aktif (tidak termasuk alumni) di kelas ini.
     */
    public function activeStudents()
    {
        return $this->hasMany(Student::class, 'id_kelas', 'id')->aktif();
    }

    public const TINGKAT_A = 'A';
    public const TINGKAT_B = 'B';

    /**
     * Filter berdasarkan tingkat kelas (disimpan di kolom nama_kelas: "A" / "B").
     */
    public function scopeTingkat($query, string $tingkat)
    {
        return $query->where('nama_kelas', $tingkat);
    }

    public function isTingkatA(): bool
    {
        return $this->nama_kelas === self::TINGKAT_A;
    }

    public function isTingkatB(): bool
    {
        return $this->nama_kelas === self::TINGKAT_B;
    }
}
