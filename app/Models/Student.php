<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Student extends Model
{
    protected $fillable = [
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
        'no_hp',
        'pekerjaan_ayah',
        'pekerjaan_ibu',
        'alamat',
        'desa',
        'kecamatan',
        'kabupaten',
        'provinsi',
        'foto',
        'school_id',
    ];

    public function school()
    {
        return $this->belongsTo(School::class);
    }

    public function classRoom()
    {
        return $this->belongsTo(ClassRoom::class, 'id_kelas', 'id'); // => sama saja denga menambhakna 'id' atau tidak karena default foreign key nya pasti 'id'
    }

    /**
     * Get the photos for the student.
     */
    public function fotoKegiatanSiswas()
    {
        return $this->hasMany(FotoKegiatanSiswa::class, 'siswa_id');
    }

    /**
     * Get the catatan for the student.
     */
    public function catatanSiswas()
    {
        return $this->hasMany(CatatanSiswa::class, 'student_id');
    }

    /**
     * Get the full URL for the student's photo.
     */
    protected function fotoUrl(): Attribute
    {
        return Attribute::make(
            get: function ($value, $attributes) {
                if (empty($attributes['foto'])) {
                    return null;
                }

                // If the path starts with 'http', it's already a full URL
                if (str_starts_with($attributes['foto'], 'http')) {
                    return $attributes['foto'];
                }

                // For local storage, we need to serve files through a route
                // since they're not in public directory
                return route('files.show', $attributes['foto']);
            }
        );
    }

    /**
     * Handle photo deletion when student is deleted.
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($student) {
            if ($student->foto) {
                $photoPath = storage_path('app/' . $student->foto);
                if (file_exists($photoPath)) {
                    unlink($photoPath);
                }
            }
        });
    }
}
