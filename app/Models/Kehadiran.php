<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Kehadiran extends Model
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'kelas_id',
        'semester_id',
        'sakit',
        'izin',
        'tanpa_keterangan',
        'school_id',
    ];

    protected $casts = [
        'sakit' => 'integer',
        'izin' => 'integer',
        'tanpa_keterangan' => 'integer',
    ];

    /**
     * Get the student that owns the kehadiran.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    /**
     * Get the kelas that owns the kehadiran.
     */
    public function kelas(): BelongsTo
    {
        return $this->belongsTo(ClassRoom::class, 'kelas_id');
    }

    /**
     * Get the semester that owns the kehadiran.
     */
    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class, 'semester_id');
    }

    /**
     * Get the school that owns the kehadiran.
     */
    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Get total kehadiran days.
     */
    public function getTotalHadirAttribute(): int
    {
        return $this->sakit + $this->izin + $this->tanpa_keterangan;
    }

    /**
     * Get total absence (sakit + izin).
     */
    public function getTotalTidakHadirAttribute(): int
    {
        return $this->sakit + $this->izin;
    }

    /**
     * Scope a query to only include kehadiran for a specific student.
     */
    public function scopeForStudent($query, $studentId)
    {
        return $query->where('student_id', $studentId);
    }

    /**
     * Scope a query to only include kehadiran for a specific kelas.
     */
    public function scopeForKelas($query, $kelasId)
    {
        return $query->where('kelas_id', $kelasId);
    }

    /**
     * Scope a query to only include kehadiran for a specific semester.
     */
    public function scopeForSemester($query, $semesterId)
    {
        return $query->where('semester_id', $semesterId);
    }
}