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
                // Check environment to determine URL method
                if (env('APP_ENV') === 'production') {
                    // In production, use direct URL from photos disk
                    return Storage::disk('photos')->url($attributes['path']);
                } else {
                    // In local development, use route to serve files
                    return route('files.photos', $attributes['path']);
                }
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
                Storage::disk('photos')->delete($fotoKegiatan->path);
            }
        });
    }
}
