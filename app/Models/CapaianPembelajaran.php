<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CapaianPembelajaran extends Model
{
    protected $table = 'capaian_pembelajaran';

    protected $primaryKey = 'id';

    public $incrementing = true;

    protected $fillable = [
        'semester_id',
        'kelas_id',
        'nama_capaian',
        'school_id'
    ];

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($capaianPembelajaran) {
            // Delete related sub capaian pembelajaran
            $capaianPembelajaran->sub_capaian_pembelajaran()->delete();
        });
    }

    public function school()
    {
        return $this->belongsTo(School::class);
    }

    public function semester()
    {
        return $this->belongsTo(Semester::class, 'semester_id', 'id');
    }

    public function classRoom()
    {
        return $this->belongsTo(ClassRoom::class, 'kelas_id', 'id');
    }

    public function sub_capaian_pembelajaran()
    {
        return $this->hasMany(SubCapaianPembelajaran::class, 'capaian_id', 'id')->orderBy('id');
    }

    /**
     * Get the photos for the capaian pembelajaran.
     */
    public function fotoKegiatanSiswas()
    {
        return $this->hasMany(FotoKegiatanSiswa::class, 'nama_capaian_id');
    }
}
