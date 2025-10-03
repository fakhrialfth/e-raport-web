<?php

namespace App\Imports;

use App\Models\Student;
use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class StudentsImport implements ToModel, WithHeadingRow
{
    /**
    * @param array $row
    *
    * @return \Illuminate\Database\Eloquent\Model|null
    */
    public function model(array $row)
    {
        // dd($row); ==> // cek isi row dari file CSV
        return new Student([
            'nama_siswa'     => $row['nama_siswa'],
            'id_kelas'       => $row['id_kelas'],
            'tinggi'         => $row['tinggi'],
            'berat'          => $row['berat'],
            'panggilan'      => $row['panggilan'],
            'nisn'           => $row['nisn'],
            'jenis_kelamin'  => $row['jenis_kelamin'],
            'tempat_lahir'   => $row['tempat_lahir'],
            'tanggal_lahir'  => $this->transformDate($row['tanggal_lahir']),
            'agama'          => $row['agama'],
            'anak_ke'        => $row['anak_ke'],
            'nama_ayah'      => $row['nama_ayah'],
            'nama_ibu'       => $row['nama_ibu'],
            'alamat'         => $row['alamat'],
        ]);
    }

    /**
     * Guard untuk mengubah format tanggal dari Excel
     */
    protected function transformDate($value){
        try {
            if (is_numeric($value)) {
                // Excel serial number → konversi ke d/m/y
                return Date::excelToDateTimeObject($value)->format('d/m/yy');
            }

            if (!empty($value)) {
                // String seperti "11-11-2020"
                return Carbon::parse($value)->format('d/m/yy');
            }

            return null; // kalau kosong
        } catch (\Exception $e) {
            return null; // fallback kalau format tidak valid
        }
    }
}
