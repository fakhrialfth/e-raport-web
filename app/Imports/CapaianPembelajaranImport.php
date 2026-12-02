<?php

namespace App\Imports;

use App\Models\CapaianPembelajaran;
use App\Models\SubCapaianPembelajaran;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithUpserts;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Concerns\WithBatchInserts;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class CapaianPembelajaranImport implements ToModel, WithHeadingRow, WithValidation, WithChunkReading
{
    private $successCount = 0;
    private $errorCount = 0;
    private $errors = [];
    protected $schoolId;

    /**
     * Constructor untuk inject school_id
     */
    public function __construct($schoolId = null)
    {
        $this->schoolId = $schoolId;
    }

    /**
     * Get success count
     */
    public function getSuccessCount()
    {
        return $this->successCount;
    }

    /**
     * Get error count
     */
    public function getErrorCount()
    {
        return $this->errorCount;
    }

    /**
     * Get errors
     */
    public function getErrors()
    {
        return $this->errors;
    }
    /**
     * Define validation rules
     */
    public function rules(): array
    {
        $rules = [
            'nama_capaian' => 'required|string|max:1000',
            'semester_id' => 'required|integer|exists:semesters,id',
            'kelas_id' => 'required|integer|exists:class_rooms,id',
        ];

        // Add validation rules for up to 100 sub capaian columns
        for ($i = 1; $i <= 100; $i++) {
            $rules["sub_capaian_{$i}"] = 'nullable|string|max:1000';
            $rules["sub_capaian_pembelajaran_{$i}"] = 'nullable|string|max:1000';
        }

        return $rules;
    }

    /**
     * Custom validation messages
     */
    public function customValidationMessages()
    {
        $messages = [
            'nama_capaian.required' => 'Kolom nama_capaian wajib diisi',
            'nama_capaian.max' => 'Kolom nama_capaian maksimal 1000 karakter',
            'semester_id.required' => 'Kolom semester_id wajib diisi',
            'semester_id.exists' => 'Semester ID tidak valid',
            'kelas_id.required' => 'Kolom kelas_id wajib diisi',
            'kelas_id.exists' => 'Kelas ID tidak valid',
        ];

        // Add validation messages for sub capaian columns
        for ($i = 1; $i <= 100; $i++) {
            $messages["sub_capaian_{$i}.max"] = "Kolom sub_capaian_{$i} maksimal 1000 karakter";
            $messages["sub_capaian_pembelajaran_{$i}.max"] = "Kolom sub_capaian_pembelajaran_{$i} maksimal 1000 karakter";
        }

        return $messages;
    }

    /**
     * Handle validation failures
     */
    public function onFailure(\Throwable $e)
    {
        $this->errorCount++;
        $this->errors[] = $e->getMessage();
        Log::error('Import error: ' . $e->getMessage());
    }

    /**
     * Define chunk size for reading
     */
    public function chunkSize(): int
    {
        return 50; // Read 50 rows at a time
    }

    /**
     * @param array $row
     * @return \Illuminate\Database\Eloquent\Model|null
     */
    public function model(array $row)
    {
        try {
            // Jika school_id tidak ada, skip import
            if (!$this->schoolId) {
                $this->errorCount++;
                $this->errors[] = "School ID tidak valid";
                return null;
            }

            // Validasi kelas milik sekolah yang benar
            $kelasExists = \DB::table('class_rooms')
                ->where('id', $row['kelas_id'])
                ->where('school_id', $this->schoolId)
                ->exists();

            if (!$kelasExists) {
                $this->errorCount++;
                $this->errors[] = "Kelas ID {$row['kelas_id']} tidak valid atau tidak ditemukan di sekolah ini";
                return null;
            }

            // Cegah capaian ganda (keunikan tidak lagi dijaga database karena kolom TEXT)
            $sudahAda = CapaianPembelajaran::where('semester_id', (int) $row['semester_id'])
                ->where('kelas_id', (int) $row['kelas_id'])
                ->where('school_id', $this->schoolId)
                ->where('nama_capaian', trim($row['nama_capaian']))
                ->exists();

            if ($sudahAda) {
                $this->errorCount++;
                $this->errors[] = "Capaian \"" . trim($row['nama_capaian']) . "\" sudah ada untuk semester dan kelas ini (baris dilewati)";
                return null;
            }

            // Use database transaction for data integrity
            return DB::transaction(function () use ($row) {
                // Create capaian pembelajaran dengan validasi dari Laravel Excel
                $capaian = CapaianPembelajaran::create([
                    'semester_id' => (int)$row['semester_id'],
                    'kelas_id' => (int)$row['kelas_id'],
                    'nama_capaian' => trim($row['nama_capaian']),
                    'school_id' => $this->schoolId // Tambah school_id
                ]);

                // Handle sub capaian pembelajaran (multiple columns)
                $this->createSubCapaian($capaian->id, $row);

                $this->successCount++;
                return $capaian;
            });

        } catch (\Exception $e) {
            $this->errorCount++;
            $this->errors[] = "Error pada baris: " . json_encode($row) . " - " . $e->getMessage();
            Log::error('Import row error: ' . $e->getMessage() . ' | Row: ' . json_encode($row));
            return null;
        }
    }

    /**
     * Create sub capaian pembelajaran from multiple columns
     */
    private function createSubCapaian($capaianId, $row)
    {
        // Define possible sub capaian column names for up to 100 sub capaian
        $subCapaianColumns = [];

        // Generate sub_capaian_1 to sub_capaian_100
        for ($i = 1; $i <= 100; $i++) {
            $subCapaianColumns[] = "sub_capaian_{$i}";
            $subCapaianColumns[] = "sub_capaian_pembelajaran_{$i}";
        }

        $sudahDibuat = [];

        foreach ($subCapaianColumns as $column) {
            if (isset($row[$column]) && !empty(trim($row[$column]))) {
                $nama = trim($row[$column]);

                // Lewati sub capaian yang ditulis dua kali di baris yang sama
                $key = mb_strtolower($nama);
                if (isset($sudahDibuat[$key])) {
                    continue;
                }
                $sudahDibuat[$key] = true;

                SubCapaianPembelajaran::create([
                    'capaian_id' => $capaianId,
                    'nama_sub_capaian' => $nama,
                    'school_id' => $this->schoolId // Tambah school_id
                ]);
            }
        }
    }
}