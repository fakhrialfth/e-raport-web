<?php

namespace App\Http\Controllers;

use App\Models\School;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class DashboardController extends Controller
{
    use HasSchoolScope;

    public function index(Request $request)
    {
        // Get current school
        $schoolId = $this->getCurrentSchoolId($request);
        $currentSchool = session('current_school');

        // Get statistics data filtered by school
        $studentQuery = $this->withSchoolScope(Student::class, $request);
        $teacherQuery = $this->withSchoolScope(Teacher::class, $request);
        $classRoomQuery = $this->withSchoolScope(ClassRoom::class, $request);

        $stats = [
            'jumlah_siswa' => $studentQuery->aktif()->count(),
            'jumlah_guru' => $teacherQuery->count(),
            'jumlah_kelas' => $classRoomQuery->count(),
            'nama_sekolah' => $currentSchool?->nama_sekolah ?? 'Belum ada nama sekolah',
        ];

        return Inertia::render('dashboard', [
            'stats' => $stats
        ]);
    }
}