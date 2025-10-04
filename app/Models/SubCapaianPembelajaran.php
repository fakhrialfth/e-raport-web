<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubCapaianPembelajaran extends Model
{
    protected $table = 'sub_capaian_pembelajaran';

    protected $fillable = [
        'capaian_id',
        'nama_sub_capaian'
    ];

    public function capaianPembelajaran()
    {
        return $this->belongsTo(CapaianPembelajaran::class, 'capaian_id', 'id');
    }
}