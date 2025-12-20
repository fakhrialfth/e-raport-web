<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;

class FotoKegiatanSiswa extends Model
{
    use HasFactory;

    protected $table = 'foto_kegiatan_siswa';

    protected $fillable = [
        'siswa_id',
        'nama_capaian_id',
        'path',
        'school_id',
    ];

    protected $hidden = [
        'created_at',
        'updated_at',
    ];

    /**
     * Get the student that owns the photo.
     */
    public function student()
    {
        return $this->belongsTo(Student::class, 'siswa_id');
    }

    /**
     * Get the capaian pembelajaran that owns the photo.
     */
    public function capaianPembelajaran()
    {
        return $this->belongsTo(CapaianPembelajaran::class, 'nama_capaian_id');
    }

    /**
     * Get the school that owns the photo.
     */
    public function school()
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Get the photo URL attribute.
     */
    protected function fotoUrl(): Attribute
    {
        return Attribute::make(
            get: function ($value, $attributes) {
                if (empty($attributes['path'])) {
                    return null;
                }
                if (str_starts_with($attributes['path'], 'http')) {
                    return $attributes['path'];
                }
                // For local storage, we need to serve files through a route
                // since they're not in public directory
                return route('files.show', $attributes['path']);
            }
        );
    }

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        // Delete photo when model is deleted
        static::deleting(function ($fotoKegiatan) {
            if ($fotoKegiatan->path) {
                $photoPath = storage_path('app/' . $fotoKegiatan->path);
                if (file_exists($photoPath)) {
                    unlink($photoPath);
                }
            }
        });
    }
}
