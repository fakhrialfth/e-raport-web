<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use App\Models\ClassRoom;

class Teacher extends Model
{
    protected $fillable = [
        'foto',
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
        'pendidikan_terakhir',
        'school_id'
    ];

    public function school()
    {
        return $this->belongsTo(School::class);
    }

    public function classRooms()
    {
        return $this->hasMany(ClassRoom::class, 'wali_kelas_id'); // Guru bisa beberapa kelas
        // return $this->hasOne(ClassRoom::class, 'wali_kelas_id');  ==> // Guru hanya bisa satu kelas
    }

    
    /**
     * Get the user associated with the teacher
     */
    public function user()
    {
        return $this->hasOne(User::class, 'teacher_id');
    }

    /**
     * Get the full URL for the teacher's photo.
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
     * Handle photo deletion when teacher is deleted.
     */
    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($teacher) {
            if ($teacher->foto) {
                $photoPath = storage_path('app/' . $teacher->foto);
                if (file_exists($photoPath)) {
                    unlink($photoPath);
                }
            }
        });
    }
}
