<?php

namespace App\Imports;

use App\Models\ClassRoom;
use App\Models\Student;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use PhpOffice\PhpSpreadsheet\Shared\Date;

/**
 * Import data siswa dari Excel.
 *
 * Seluruh file divalidasi lebih dulu. Jika ada satu saja baris yang salah,
 * tidak ada data yang disimpan dan semua kesalahan dilaporkan per baris & kolom
 * (nomor baris mengikuti nomor baris di Excel).
 */
class StudentsImport implements ToCollection, WithHeadingRow
{
    /** Kolom wajib => label yang ditampilkan ke user */
    public const REQUIRED_COLUMNS = [
        'nama_siswa' => 'Nama Siswa',
        'id_kelas' => 'ID Kelas',
        'nisn' => 'NISN',
        'tempat_lahir' => 'Tempat Lahir',
        'tanggal_lahir' => 'Tanggal Lahir',
    ];

    protected array $importErrors = [];
    protected int $importedCount = 0;
    protected int $totalRows = 0;

    public function __construct(protected $schoolId = null)
    {
    }

    public function collection(Collection $rows)
    {
        if (!$this->schoolId) {
            $this->importErrors[] = 'Sekolah tidak ditemukan. Silakan login kembali.';
            return;
        }

        if (!$this->validateHeaders($rows)) {
            return;
        }

        $kelasIds = ClassRoom::where('school_id', $this->schoolId)->pluck('id')->map(fn ($id) => (string) $id)->all();

        $students = [];
        $nisnInFile = [];

        foreach ($rows as $index => $row) {
            $rowNumber = $index + 2; // baris 1 = header
            $row = $row->toArray();

            if ($this->isEmptyRow($row)) {
                continue;
            }

            $this->totalRows++;
            $nama = $this->clean($row['nama_siswa'] ?? null);
            $prefix = "Baris {$rowNumber}" . ($nama !== '' ? " ({$nama})" : '');
            $rowErrors = [];

            // 1. Kolom wajib
            foreach (self::REQUIRED_COLUMNS as $column => $label) {
                if ($this->clean($row[$column] ?? null) === '') {
                    $rowErrors[] = "{$label} wajib diisi";
                }
            }

            // 2. ID Kelas
            $idKelas = $this->normalizeNumber($row['id_kelas'] ?? null);
            if ($idKelas !== '') {
                if (!ctype_digit($idKelas)) {
                    $rowErrors[] = "ID Kelas '{$idKelas}' harus berupa angka (lihat kolom ID Kelas di menu Data Kelas)";
                } elseif (!in_array($idKelas, $kelasIds, true)) {
                    $rowErrors[] = "ID Kelas '{$idKelas}' tidak ditemukan di sekolah Anda (lihat kolom ID Kelas di menu Data Kelas)";
                }
            }

            // 3. NISN
            $nisn = $this->normalizeNumber($row['nisn'] ?? null);
            if ($nisn !== '') {
                if (!ctype_digit($nisn)) {
                    $rowErrors[] = "NISN '{$nisn}' hanya boleh berisi angka";
                } elseif (isset($nisnInFile[$nisn])) {
                    $rowErrors[] = "NISN '{$nisn}' sama dengan NISN di baris {$nisnInFile[$nisn]}";
                } else {
                    $nisnInFile[$nisn] = $rowNumber;
                }
            }

            // 4. Tanggal lahir
            $tanggalLahir = null;
            $rawTanggal = $this->clean($row['tanggal_lahir'] ?? null);
            if ($rawTanggal !== '') {
                $tanggalLahir = $this->parseDate($row['tanggal_lahir']);
                if (!$tanggalLahir) {
                    $rowErrors[] = "Tanggal Lahir '{$rawTanggal}' tidak valid, gunakan format DD/MM/YYYY (contoh: 25/07/2020)";
                }
            }

            // 5. Kolom opsional yang punya format tertentu
            $jenisKelamin = $this->normalizeJenisKelamin($row['jenis_kelamin'] ?? null);
            if ($jenisKelamin === false) {
                $rowErrors[] = "Jenis Kelamin '{$this->clean($row['jenis_kelamin'])}' tidak valid, isi dengan Laki-laki atau Perempuan";
            }

            $anakKe = $this->normalizeNumber($row['anak_ke'] ?? null);
            if ($anakKe !== '' && !ctype_digit($anakKe)) {
                $rowErrors[] = "Anak Ke '{$anakKe}' harus berupa angka";
            }

            if (!empty($rowErrors)) {
                $this->importErrors[] = "{$prefix}: " . implode('; ', $rowErrors) . '.';
                continue;
            }

            $students[$rowNumber] = [
                'nama_siswa' => $nama,
                'id_kelas' => (int) $idKelas,
                'nisn' => $nisn,
                'tempat_lahir' => $this->clean($row['tempat_lahir']),
                'tanggal_lahir' => $tanggalLahir,
                'jenis_kelamin' => $jenisKelamin,
                'anak_ke' => $anakKe !== '' ? (int) $anakKe : null,
                'tinggi' => $this->nullable($row['tinggi'] ?? null),
                'berat' => $this->nullable($row['berat'] ?? null),
                'panggilan' => $this->nullable($row['panggilan'] ?? null),
                'agama' => $this->nullable($row['agama'] ?? null),
                'nama_ayah' => $this->nullable($row['nama_ayah'] ?? null),
                'nama_ibu' => $this->nullable($row['nama_ibu'] ?? null),
                'no_hp' => $this->nullable($this->normalizeNumber($row['no_hp'] ?? null)),
                'pekerjaan_ayah' => $this->nullable($row['pekerjaan_ayah'] ?? null),
                'pekerjaan_ibu' => $this->nullable($row['pekerjaan_ibu'] ?? null),
                'alamat' => $this->nullable($row['alamat'] ?? null),
                'desa' => $this->nullable($row['desa'] ?? null),
                'kecamatan' => $this->nullable($row['kecamatan'] ?? null),
                'kabupaten' => $this->nullable($row['kabupaten'] ?? null),
                'provinsi' => $this->nullable($row['provinsi'] ?? null),
                'school_id' => $this->schoolId,
            ];
        }

        if ($this->totalRows === 0 && empty($this->importErrors)) {
            $this->importErrors[] = 'Tidak ada data siswa di file. Isi data mulai baris ke-2 (baris 1 adalah judul kolom).';
            return;
        }

        $this->checkExistingNisn($students);

        if (!empty($this->importErrors)) {
            return;
        }

        DB::transaction(function () use ($students) {
            foreach ($students as $data) {
                Student::create($data);
            }
        });

        $this->importedCount = count($students);
    }

    /**
     * Pastikan semua kolom wajib ada di baris judul.
     */
    protected function validateHeaders(Collection $rows): bool
    {
        if ($rows->isEmpty()) {
            $this->importErrors[] = 'File kosong. Isi data siswa sesuai template (gunakan tombol Download Format).';
            return false;
        }

        $headers = array_keys($rows->first()->toArray());
        $missing = [];

        foreach (self::REQUIRED_COLUMNS as $column => $label) {
            if (!in_array($column, $headers, true)) {
                $missing[] = "{$label} ({$column})";
            }
        }

        if (!empty($missing)) {
            $this->importErrors[] = 'Kolom berikut tidak ditemukan di baris judul (baris 1): ' . implode(', ', $missing)
                . '. Gunakan template dari tombol Download Format dan jangan ubah judul kolomnya.';
            return false;
        }

        return true;
    }

    /**
     * NISN bersifat unik untuk seluruh sistem.
     */
    protected function checkExistingNisn(array $students): void
    {
        $nisnRows = [];
        foreach ($students as $rowNumber => $data) {
            $nisnRows[$data['nisn']] = $rowNumber;
        }

        if (empty($nisnRows)) {
            return;
        }

        $existing = Student::whereIn('nisn', array_keys($nisnRows))
            ->get(['nisn', 'nama_siswa', 'school_id']);

        foreach ($existing as $student) {
            $rowNumber = $nisnRows[$student->nisn];
            $nama = $students[$rowNumber]['nama_siswa'];
            $pemilik = (int) $student->school_id === (int) $this->schoolId
                ? "atas nama {$student->nama_siswa}"
                : 'di sekolah lain';

            $this->importErrors[] = "Baris {$rowNumber} ({$nama}): NISN '{$student->nisn}' sudah terdaftar {$pemilik}.";
        }

        // Urutkan sesuai nomor baris
        usort($this->importErrors, function ($a, $b) {
            preg_match('/^Baris (\d+)/', $a, $ma);
            preg_match('/^Baris (\d+)/', $b, $mb);
            return ((int) ($ma[1] ?? 0)) <=> ((int) ($mb[1] ?? 0));
        });
    }

    /**
     * Baris tanpa data siswa (mis. baris contoh di template yang hanya berisi id_kelas) dilewati.
     */
    protected function isEmptyRow(array $row): bool
    {
        foreach ($row as $column => $value) {
            if ($column === 'id_kelas') {
                continue;
            }
            if ($this->clean($value) !== '') {
                return false;
            }
        }

        return true;
    }

    protected function clean($value): string
    {
        return trim((string) ($value ?? ''));
    }

    protected function nullable($value): ?string
    {
        $value = $this->clean($value);
        return $value === '' ? null : $value;
    }

    /**
     * Excel sering membaca angka sebagai float (mis. 1234567890.0); ubah ke string angka utuh.
     */
    protected function normalizeNumber($value): string
    {
        if (is_float($value) && floor($value) == $value) {
            return sprintf('%.0f', $value);
        }

        return $this->clean($value);
    }

    /**
     * @return string|null|false  null jika kosong, false jika tidak valid
     */
    protected function normalizeJenisKelamin($value): string|null|false
    {
        $value = strtolower($this->clean($value));

        if ($value === '') {
            return null;
        }

        $value = str_replace([' ', '_'], '-', $value);

        return match ($value) {
            'l', 'laki-laki', 'laki', 'lakilaki', 'pria' => 'Laki-laki',
            'p', 'perempuan', 'wanita' => 'Perempuan',
            default => false,
        };
    }

    /**
     * Ubah tanggal dari Excel ke format d/m/Y (format yang dipakai aplikasi).
     */
    protected function parseDate($value): ?string
    {
        try {
            if (is_numeric($value)) {
                $date = Carbon::instance(Date::excelToDateTimeObject($value));
            } else {
                $value = $this->clean($value);
                $date = null;

                foreach (['d/m/Y', 'd-m-Y', 'd.m.Y', 'Y-m-d', 'Y/m/d'] as $format) {
                    $parsed = \DateTime::createFromFormat('!' . $format, $value);
                    if ($parsed && $parsed->format($format) === $value) {
                        $date = Carbon::instance($parsed);
                        break;
                    }
                }

                // Toleransi tanggal/bulan tanpa angka 0 di depan, mis. 5/7/2020
                if (!$date && preg_match('/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/', $value, $m)
                    && checkdate((int) $m[2], (int) $m[1], (int) $m[3])) {
                    $date = Carbon::create((int) $m[3], (int) $m[2], (int) $m[1]);
                }
            }
        } catch (\Throwable $e) {
            return null;
        }

        if (!$date || $date->year < 1900 || $date->isFuture()) {
            return null;
        }

        return $date->format('d/m/Y');
    }

    public function getImportErrors(): array
    {
        return $this->importErrors;
    }

    public function hasErrors(): bool
    {
        return !empty($this->importErrors);
    }

    public function getImportedCount(): int
    {
        return $this->importedCount;
    }

    public function getTotalRows(): int
    {
        return $this->totalRows;
    }
}
