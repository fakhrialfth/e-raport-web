<?php

namespace App\Http\Controllers;

use App\Models\CatatanSiswa;
use App\Models\Student;
use App\Models\Semester;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CatatanSiswaController extends Controller
{
    /**
     * Get catatan for specific student, semester, and kelas.
     */
    public function show(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'required|exists:class_rooms,id',
        ]);

        try {
            $catatan = CatatanSiswa::forStudentSemesterKelas(
                $validated['student_id'],
                $validated['semester_id'],
                $validated['kelas_id']
            )->with(['student', 'semester', 'classRoom', 'teacher'])
            ->first();

            return response()->json([
                'success' => true,
                'data' => $catatan,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil data catatan: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Store or update catatan siswa.
     */
    public function storeOrUpdate(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'required|exists:class_rooms,id',
            'catatan' => 'nullable|string|max:2000',
        ]);

        try {
            $user = Auth::user();
            $guruId = null;

            // Get guru_id if user is a teacher
            if ($user && $user->teacher) {
                $guruId = $user->teacher->id;
            }

            $catatan = CatatanSiswa::updateOrCreate(
                [
                    'student_id' => $validated['student_id'],
                    'semester_id' => $validated['semester_id'],
                    'kelas_id' => $validated['kelas_id'],
                ],
                [
                    'catatan' => $validated['catatan'],
                    'guru_id' => $guruId,
                ]
            );

            // Load relationships for response
            $catatan->load(['student', 'semester', 'classRoom', 'teacher']);

            return response()->json([
                'success' => true,
                'message' => 'Catatan siswa berhasil disimpan.',
                'data' => $catatan,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan catatan: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete catatan siswa.
     */
    public function destroy($id)
    {
        try {
            $catatan = CatatanSiswa::findOrFail($id);

            // Check authorization
            $user = Auth::user();
            if (!$user->isAdmin() && ($user->teacher && $catatan->guru_id !== $user->teacher->id)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized action.',
                ], 403);
            }

            $catatan->delete();

            return response()->json([
                'success' => true,
                'message' => 'Catatan siswa berhasil dihapus.',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus catatan: ' . $e->getMessage(),
            ], 500);
        }
    }
}
