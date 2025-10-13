<?php

namespace App\Http\Controllers;

use App\Models\Kehadiran;
use App\Models\Student;
use App\Models\Semester;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AttendanceController extends Controller
{
    /**
     * Tampilkan halaman data kehadiran siswa per kelas dan semester.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $kelasId = $request->get('kelas_id');
        $semesterId = $request->get('semester_id');

        // Ambil semua semester dan kelas untuk dropdown
        $semesters = Semester::orderBy('id', 'asc')->get();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelas = ClassRoom::orderBy('nama_kelas', 'asc')->orderBy('sub_kelas', 'asc')->get();
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
            if ($user->teacher) {
                $kelas = ClassRoom::where('wali_kelas_id', $user->teacher->id)
                    ->orderBy('nama_kelas', 'asc')
                    ->orderBy('sub_kelas', 'asc')
                    ->get();
            } else {
                $kelas = collect();
            }
        }

        // Validate if user has access to requested class
        if ($kelasId && !$user->isAdmin()) {
            $hasAccess = $kelas->contains('id', $kelasId);
            if (!$hasAccess) {
                abort(403, 'Unauthorized action.');
            }
        }

        // Jika kelas dan semester sudah dipilih, ambil data siswa dan kehadiran
        if ($kelasId && $semesterId) {
            // Ambil semua siswa di kelas tersebut
            $students = Student::where('id_kelas', $kelasId)
                ->orderBy('nama_siswa', 'asc')
                ->get();

            // Ambil data kehadiran yang sudah ada
            $kehadirans = Kehadiran::whereIn('student_id', $students->pluck('id'))
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId)
                ->get()
                ->keyBy('student_id'); // Index by student_id for easy lookup
        } else {
            $students = [];
            $kehadirans = [];
        }

        return Inertia::render('Attendance/Index', [
            'students' => $students,
            'kehadirans' => $kehadirans,
            'kelas_id' => $kelasId ? (int)$kelasId : null,
            'semester_id' => $semesterId ? (int)$semesterId : null,
            'semesters' => $semesters,
            'kelas' => $kelas,
        ]);
    }

    /**
     * Simpan atau update data kehadiran siswa.
     */
    public function storeOrUpdate(Request $request)
    {
        $user = auth()->user();

        // Check authorization for kelas access
        if ($request->get('kelas_id') && !$user->isAdmin()) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $request->get('kelas_id'))) {
                abort(403, 'Unauthorized action.');
            }
        }

        try {
            $validated = $request->validate([
                'student_id' => 'required|exists:students,id',
                'kelas_id' => 'required|exists:class_rooms,id',
                'semester_id' => 'required|exists:semesters,id',
                'sakit' => 'required|integer|min:0',
                'izin' => 'required|integer|min:0',
                'tanpa_keterangan' => 'required|integer|min:0',
            ]);

            DB::beginTransaction();

            // Cek apakah data kehadiran sudah ada
            $kehadiran = Kehadiran::where('student_id', $validated['student_id'])
                ->where('kelas_id', $validated['kelas_id'])
                ->where('semester_id', $validated['semester_id'])
                ->first();

            if ($kehadiran) {
                // Update existing record
                $kehadiran->update($validated);
            } else {
                // Create new record
                $kehadiran = Kehadiran::create($validated);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Data kehadiran berhasil disimpan',
                'data' => $kehadiran
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error: ' . implode(', ', $e->errors())
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error saving attendance: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan data kehadiran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Bulk store/update kehadiran untuk multiple siswa.
     */
    public function bulkStore(Request $request)
    {
        $user = auth()->user();

        // Check authorization for kelas access from first item in data array
        if (!empty($request->get('data')[0]['kelas_id']) && !$user->isAdmin()) {
            $kelasId = $request->get('data')[0]['kelas_id'];
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $kelasId)) {
                abort(403, 'Unauthorized action.');
            }
        }

        try {
            $validated = $request->validate([
                'data' => 'required|array',
                'data.*.student_id' => 'required|exists:students,id',
                'data.*.kelas_id' => 'required|exists:class_rooms,id',
                'data.*.semester_id' => 'required|exists:semesters,id',
                'data.*.sakit' => 'required|integer|min:0',
                'data.*.izin' => 'required|integer|min:0',
                'data.*.tanpa_keterangan' => 'required|integer|min:0',
            ]);

            DB::beginTransaction();

            $results = [];
            foreach ($validated['data'] as $data) {
                // Cek apakah data kehadiran sudah ada
                $kehadiran = Kehadiran::where('student_id', $data['student_id'])
                    ->where('kelas_id', $data['kelas_id'])
                    ->where('semester_id', $data['semester_id'])
                    ->first();

                if ($kehadiran) {
                    // Update existing record
                    $kehadiran->update($data);
                } else {
                    // Create new record
                    $kehadiran = Kehadiran::create($data);
                }

                $results[] = $kehadiran;
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Data kehadiran berhasil disimpan untuk ' . count($results) . ' siswa',
                'data' => $results
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error: ' . implode(', ', $e->errors())
            ], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error bulk saving attendance: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan data kehadiran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Hapus data kehadiran siswa.
     */
    public function destroy($id)
    {
        try {
            $kehadiran = Kehadiran::findOrFail($id);
            $kehadiran->delete();

            return response()->json([
                'success' => true,
                'message' => 'Data kehadiran berhasil dihapus'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus data kehadiran: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get kehadiran data for specific student.
     */
    public function show($studentId)
    {
        $kehadiran = Kehadiran::with(['student', 'kelas', 'semester'])
            ->where('student_id', $studentId)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $kehadiran
        ]);
    }
}