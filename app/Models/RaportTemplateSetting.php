<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RaportTemplateSetting extends Model
{
    protected $fillable = [
        'logo_biodata_sekolah',
        'logo_kop_kiri',
        'logo_kop_kanan',
        'judul_kop_surat',
        'tanggal_penandatanganan',
        'menggunakan_template_background',
    ];

    protected $casts = [
        'tanggal_penandatanganan' => 'date',
        'menggunakan_template_background' => 'boolean',
    ];
}
