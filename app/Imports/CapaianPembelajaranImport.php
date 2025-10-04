<?php

namespace App\Imports;

use App\Models\CapaianPembelajaran;
use App\Models\SubCapaianPembelajaran;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithUpserts;
use Maatwebsite\Excel\Concerns\WithValidation;
use Illuminate\Support\Facades\Log;

class CapaianPembelajaranImport implements ToModel, WithHeadingRow, WithValidation
{
    private $successCount = 0;
    private $errorCount = 0;
    private $errors = [];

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
        return [
            'nama_capaian' => 'required|string|max:255',
            'semester_id' => 'required|integer|exists:semesters,id',
            'kelas_id' => 'required|integer|exists:class_rooms,id',
        ];
    }

    /**
     * Custom validation messages
     */
    public function customValidationMessages()
    {
        return [
            'nama_capaian.required' => 'Kolom nama_capaian wajib diisi',
            'nama_capaian.max' => 'Kolom nama_capaian maksimal 255 karakter',
            'semester_id.required' => 'Kolom semester_id wajib diisi',
            'semester_id.exists' => 'Semester ID tidak valid',
            'kelas_id.required' => 'Kolom kelas_id wajib diisi',
            'kelas_id.exists' => 'Kelas ID tidak valid',
        ];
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
     * @param array $row
     * @return \Illuminate\Database\Eloquent\Model|null
     */
    public function model(array $row)
    {
        try {
            // Create capaian pembelajaran dengan validasi dari Laravel Excel
            $capaian = CapaianPembelajaran::create([
                'semester_id' => (int)$row['semester_id'],
                'kelas_id' => (int)$row['kelas_id'],
                'nama_capaian' => trim($row['nama_capaian'])
            ]);

            // Handle sub capaian pembelajaran (multiple columns)
            $this->createSubCapaian($capaian->id, $row);

            $this->successCount++;
            return $capaian;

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
        // Define possible sub capaian column names
        $subCapaianColumns = [
            'sub_capaian_1', 'sub_capaian_2', 'sub_capaian_3', 'sub_capaian_4', 'sub_capaian_5',
            'sub_capaian_6', 'sub_capaian_7', 'sub_capaian_8', 'sub_capaian_9', 'sub_capaian_10',
            'sub_capaian_pembelajaran_1', 'sub_capaian_pembelajaran_2', 'sub_capaian_pembelajaran_3',
            'sub_capaian_pembelajaran_4', 'sub_capaian_pembelajaran_5', 'sub_capaian_pembelajaran_6',
            'sub_capaian_pembelajaran_7', 'sub_capaian_pembelajaran_8', 'sub_capaian_pembelajaran_9',
            'sub_capaian_pembelajaran_10'
        ];

        foreach ($subCapaianColumns as $column) {
            if (isset($row[$column]) && !empty(trim($row[$column]))) {
                SubCapaianPembelajaran::create([
                    'capaian_id' => $capaianId,
                    'nama_sub_capaian' => trim($row[$column])
                ]);
            }
        }
    }
}