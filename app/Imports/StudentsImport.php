<?php

namespace App\Imports;

use App\Models\Student;
use Carbon\Carbon;
use PhpOffice\PhpSpreadsheet\Shared\Date;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Illuminate\Http\Request;

class StudentsImport implements ToModel, WithHeadingRow
{
    protected $importErrors = [];
    protected $warnings = [];
    protected $currentRow = 0;
    protected $importedCount = 0;
    protected $schoolId;

    /**
     * Constructor untuk inject school_id
     */
    public function __construct($schoolId = null)
    {
        $this->schoolId = $schoolId;
    }

    /**
    * @param array $row
    *
    * @return \Illuminate\Database\Eloquent\Model|null
    */
    public function model(array $row)
    {
        $this->currentRow++;

        // Jika school_id tidak ada, skip import
        if (!$this->schoolId) {
            $this->warnings[] = "Baris " . $this->currentRow . ": School ID tidak valid (baris dilewati)";
            return null;
        }

        // Validasi required fields (id_kelas tetap wajib di Excel)
        $requiredFields = ['nama_siswa', 'id_kelas', 'nisn', 'tempat_lahir', 'tanggal_lahir'];
        $missingFields = [];

        foreach ($requiredFields as $field) {
            if (!isset($row[$field]) || empty(trim($row[$field]))) {
                $missingFields[] = $field;
            }
        }

        if (!empty($missingFields)) {
            $this->warnings[] = "Baris " . $this->currentRow . ": Field berikut wajib diisi: " . implode(', ', $missingFields) . " (baris dilewati)";
            return null; // Skip this row
        }

        // Validasi id_kelas exists di database dan milik sekolah yang benar
        try {
            $kelasExists = \DB::table('class_rooms')
                ->where('id', $row['id_kelas'])
                ->where('school_id', $this->schoolId) // Pastikan kelas milik sekolah yang benar
                ->exists();

            if (!$kelasExists) {
                $this->warnings[] = "Baris " . $this->currentRow . ": ID kelas '{$row['id_kelas']}' tidak valid atau tidak ditemukan di database (baris dilewati)";
                return null;
            }
        } catch (\Exception $e) {
            $this->warnings[] = "Baris " . $this->currentRow . ": Error validasi kelas: " . $e->getMessage() . " (baris dilewati)";
            return null;
        }

        // If we get here, increment the successful import count
        $this->importedCount++;

        return new Student([
            'nama_siswa'     => trim($row['nama_siswa']),
            'id_kelas'       => $row['id_kelas'], // Tetap pakai id_kelas dari Excel
            'tinggi'         => $row['tinggi'] ?? null,
            'berat'          => $row['berat'] ?? null,
            'panggilan'      => $row['panggilan'] ?? null,
            'nisn'           => trim($row['nisn']),
            'jenis_kelamin'  => $row['jenis_kelamin'] ?? null,
            'tempat_lahir'   => trim($row['tempat_lahir']),
            'tanggal_lahir'  => $this->transformDate($row['tanggal_lahir']),
            'agama'          => $row['agama'] ?? null,
            'anak_ke'        => $row['anak_ke'] ?? null,
            'nama_ayah'      => $row['nama_ayah'] ?? null,
            'nama_ibu'       => $row['nama_ibu'] ?? null,
            'no_hp'          => $row['no_hp'] ?? null,
            'pekerjaan_ayah' => $row['pekerjaan_ayah'] ?? null,
            'pekerjaan_ibu'  => $row['pekerjaan_ibu'] ?? null,
            'alamat'         => $row['alamat'] ?? null,
            'desa'           => $row['desa'] ?? null,
            'kecamatan'      => $row['kecamatan'] ?? null,
            'kabupaten'      => $row['kabupaten'] ?? null,
            'provinsi'       => $row['provinsi'] ?? null,
            'school_id'      => $this->schoolId, // Otomatis tambah school_id dari user yang login
        ]);
    }

    /**
     * Mendapatkan semua error message
     */
    public function getImportErrors(): array
    {
        return $this->importErrors;
    }

    /**
     * Cek apakah ada error
     */
    public function hasErrors(): bool
    {
        return !empty($this->importErrors);
    }

    /**
     * Mendapatkan semua warning message
     */
    public function getImportWarnings(): array
    {
        return $this->warnings;
    }

    /**
     * Cek apakah ada warning
     */
    public function hasWarnings(): bool
    {
        return !empty($this->warnings);
    }

    /**
     * Mendapatkan jumlah data yang berhasil diimport
     */
    public function getImportedCount(): int
    {
        return $this->importedCount;
    }

    /**
     * Mendapatkan total baris yang diproses
     */
    public function getTotalRows(): int
    {
        return $this->currentRow;
    }

    /**
     * Guard untuk mengubah format tanggal dari Excel
     */
    protected function transformDate($value){
        try {
            if (is_numeric($value)) {
                // Excel serial number → konversi ke d/m/Y (tahun 4 digit)
                return Date::excelToDateTimeObject($value)->format('d/m/Y');
            }

            if (!empty($value)) {
                // String seperti "11-11-2020" atau "11/11/2020"
                return Carbon::parse($value)->format('d/m/Y');
            }

            return null; // kalau kosong
        } catch (\Exception $e) {
            return null; // fallback kalau format tidak valid
        }
    }
}
