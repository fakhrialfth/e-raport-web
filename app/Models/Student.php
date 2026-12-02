<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;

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
        'status',
        'tanggal_lulus',
    ];

    public const STATUS_AKTIF = 'aktif';
    public const STATUS_LULUS = 'lulus';

    protected function casts(): array
    {
        return [
            'tanggal_lulus' => 'date:Y-m-d',
        ];
    }

    /**
     * Siswa yang masih aktif (belum lulus).
     */
    public function scopeAktif($query)
    {
        return $query->where($query->qualifyColumn('status'), self::STATUS_AKTIF);
    }

    /**
     * Siswa yang sudah lulus (alumni).
     */
    public function scopeLulus($query)
    {
        return $query->where($query->qualifyColumn('status'), self::STATUS_LULUS);
    }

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

                // Check environment to determine URL method
                if (env('APP_ENV') === 'production') {
                    // In production, use direct URL from photos disk
                    return Storage::disk('photos')->url($attributes['foto']);
                } else {
                    // In local development, use route to serve files
                    return route('files.photos', $attributes['foto']);
                }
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
                Storage::disk('photos')->delete($student->foto);
            }
        });
    }
}
