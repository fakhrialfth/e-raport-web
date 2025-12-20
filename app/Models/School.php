<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;

class School extends Model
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
        'kode_pos',
        'email',
        'nama_kepala_sekolah',
        'nip',
        'nuptk',
        'is_active'
    ];

    /**
     * Scope untuk mendapatkan sekolah aktif
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope untuk mendapatkan sekolah tidak aktif
     */
    public function scopeInactive($query)
    {
        return $query->where('is_active', false);
    }

    /**
     * Cek apakah sekolah aktif
     */
    public function isActive(): bool
    {
        return $this->is_active === true;
    }

    protected static function boot()
    {
        parent::boot();

        // Delete logo when model is deleted
        static::deleting(function ($school) {
            if ($school->logo) {
                Storage::disk('photos')->delete($school->logo);
            }
        });
    }

    protected function logoUrl(): Attribute
    {
        return Attribute::make(
            get: function ($value, $attributes) {
                if (empty($attributes['logo'])) {
                    return null;
                }
                if (str_starts_with($attributes['logo'], 'http')) {
                    return $attributes['logo'];
                }
                // Check environment to determine URL method
                if (env('APP_ENV') === 'production') {
                    // In production, use direct URL from photos disk
                    return Storage::disk('photos')->url($attributes['logo']);
                } else {
                    // In local development, use route to serve files
                    return route('files.photos', $attributes['logo']);
                }
            }
        );
    }
}