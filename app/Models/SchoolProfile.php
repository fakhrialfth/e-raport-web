<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Support\Facades\Storage;

class SchoolProfile extends Model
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
        'nuptk'
    ];

    protected static function boot()
    {
        parent::boot();

        // Delete logo when model is deleted
        static::deleting(function ($schoolProfile) {
            if ($schoolProfile->logo) {
                $logoPath = storage_path('app/public/' . $schoolProfile->logo);
                if (file_exists($logoPath)) {
                    unlink($logoPath);
                }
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
                return url('storage/' . $attributes['logo']);
            }
        );
    }
}
