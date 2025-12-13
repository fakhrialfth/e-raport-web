<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CatatanSiswa extends Model
{
    use HasFactory;

    protected $table = 'catatan_siswas';

    protected $fillable = [
        'student_id',
        'semester_id',
        'kelas_id',
        'catatan',
        'guru_id',
        'school_id',
    ];

    protected $casts = [
        'catatan' => 'string',
    ];

    /**
     * Get the student that owns the catatan.
     */
    public function student()
    {
        return $this->belongsTo(Student::class);
    }

    /**
     * Get the semester that owns the catatan.
     */
    public function semester()
    {
        return $this->belongsTo(Semester::class);
    }

    /**
     * Get the class room that owns the catatan.
     */
    public function classRoom()
    {
        return $this->belongsTo(ClassRoom::class, 'kelas_id');
    }

    /**
     * Get the teacher that created the catatan.
     */
    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'guru_id');
    }

    /**
     * Get the school that owns the catatan.
     */
    public function school()
    {
        return $this->belongsTo(School::class);
    }

    /**
     * Scope a query to only include catatan for specific student, semester, and kelas.
     */
    public function scopeForStudentSemesterKelas($query, $studentId, $semesterId, $kelasId)
    {
        return $query->where('student_id', $studentId)
            ->where('semester_id', $semesterId)
            ->where('kelas_id', $kelasId);
    }
}
