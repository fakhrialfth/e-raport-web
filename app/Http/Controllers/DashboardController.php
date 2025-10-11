<?php

namespace App\Http\Controllers;

use App\Models\SchoolProfile;
use App\Models\Student;
use App\Models\Teacher;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        // Get statistics data
        $stats = [
            'jumlah_siswa' => Student::count(),
            'jumlah_guru' => Teacher::count(),
            'jumlah_kelas' => ClassRoom::count(),
            'nama_sekolah' => SchoolProfile::first()?->nama_sekolah ?? 'Belum ada nama sekolah',
        ];

        return Inertia::render('dashboard', [
            'stats' => $stats
        ]);
    }
}