<?php

namespace App\Http\Controllers;

use App\Models\CatatanSiswa;
use App\Models\Student;
use App\Models\Semester;
use App\Models\ClassRoom;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class CatatanSiswaController extends Controller
{
    use HasSchoolScope;
    /**
     * Display catatan siswa management page.
     */
    public function index(Request $request)
    {
        $user = Auth::user();
        $semesterId = $request->get('semester_id');
        $kelasId = $request->get('kelas_id');

        $semesters = Semester::orderBy('created_at', 'desc')->get();

        // Filter kelas berdasarkan role dan school
        if ($user->isAdmin()) {
            // Admin melihat semua kelas di sekolahnya
            $kelasQuery = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili di sekolahnya
            if ($user->teacher) {
                $kelasQuery = ClassRoom::where('wali_kelas_id', $user->teacher->id)
                    ->orderBy('nama_kelas')
                    ->orderBy('sub_kelas');
            } else {
                $kelas = collect();
            }
        }

        // Apply school scope
        if (isset($kelasQuery)) {
            $kelas = $this->applySchoolScope($kelasQuery, $request)->get();
        }

        // Validate if user has access to requested class
        if ($kelasId && !$user->isAdmin()) {
            $hasAccess = $kelas->contains('id', $kelasId);
            if (!$hasAccess) {
                abort(403, 'Unauthorized action.');
            }
        }

        $students = [];
        $catatanSiswa = [];

        // Only require semester and kelas selection, don't require guru check for showing students
        if ($semesterId && $kelasId) {
            // Get students with school scope
            $studentQuery = Student::aktif()->where('id_kelas', $kelasId)
                ->orderBy('nama_siswa');
            $students = $this->applySchoolScope($studentQuery, $request)->get();

            // Get catatan data with school scope
            $catatanQuery = CatatanSiswa::where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId);
            $catatanSiswa = $this->applySchoolScope($catatanQuery, $request)
                ->get()
                ->keyBy('student_id');

            // Debug logging
            \Log::info('Catatan data for semester ' . $semesterId . ' and kelas ' . $kelasId . ': ' . $catatanSiswa->count() . ' records found');
            \Log::info('CatatanSiswa data: ' . json_encode($catatanSiswa->toArray()));
        }

        return Inertia::render('Catatan/Index', [
            'students' => $students,
            'catatanSiswa' => $catatanSiswa,
            'semesters' => $semesters,
            'kelas' => $kelas,
            'semester_id' => $semesterId,
            'kelas_id' => $kelasId,
        ]);
    }

    /**
     * Bulk store catatan siswa for all students.
     */
    public function bulkStore(Request $request)
    {
        try {
            // Debug logging
            \Log::info('Request data: ' . json_encode($request->all()));

            $request->validate([
                'catatan.*.student_id' => 'required|exists:students,id',
                'catatan.*.semester_id' => 'required|exists:semesters,id',
                'catatan.*.kelas_id' => 'required|exists:class_rooms,id',
                'catatan.*.catatan' => 'nullable|string|max:1000',
            ]);

            $user = Auth::user();

            \Log::info('Authenticated user ID: ' . $user->id);
            \Log::info('User role: ' . $user->role);
            \Log::info('User teacher_id: ' . ($user->teacher_id ?? 'null'));

            // Get guru_id - for admin users, we can allow null, for guru users we need teacher_id
            $guruId = null;

            if ($user->isAdmin()) {
                // Admin can create catatan without guru restriction
                $guruId = null;
                \Log::info('Admin user - allowing catatan without guru restriction');
            } elseif ($user->isGuru()) {
                // For guru users, check if they have a teacher_id
                if ($user->teacher_id) {
                    $guruId = $user->teacher_id;
                    \Log::info('Guru user - using teacher_id: ' . $guruId);
                } else {
                    // Try to get teacher relationship as fallback
                    if ($user->teacher) {
                        $guruId = $user->teacher->id;
                        \Log::info('Guru user - using teacher relationship ID: ' . $guruId);
                    } else {
                        \Log::error('Guru user has no teacher_id or teacher relationship');
                        return response()->json([
                            'success' => false,
                            'message' => 'Akun guru tidak terhubung dengan data guru. Hubungi administrator.'
                        ], 403);
                    }
                }
            } else {
                \Log::error('User is neither admin nor guru');
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized - only admin and guru can create catatan'
                ], 403);
            }

            // Additional validation: check if guru has access to the requested kelas
            if (!$user->isAdmin() && isset($catatanData[0])) {
                $requestedKelasId = $catatanData[0]['kelas_id'];

                if ($user->teacher) {
                    $hasAccess = ClassRoom::where('id', $requestedKelasId)
                        ->where('wali_kelas_id', $user->teacher->id)
                        ->exists();

                    if (!$hasAccess) {
                        \Log::warning('Teacher ' . $user->teacher->id . ' tried to save catatan for kelas ' . $requestedKelasId . ' but is not wali_kelas');
                        return response()->json([
                            'success' => false,
                            'message' => 'Anda tidak memiliki akses untuk mengelola catatan di kelas ini.'
                        ], 403);
                    }
                } else {
                    \Log::error('Guru user has no teacher relationship for class access validation');
                    return response()->json([
                        'success' => false,
                        'message' => 'Akun guru tidak terhubung dengan data guru. Hubungi administrator.'
                    ], 403);
                }
            }

            $catatanData = $request->input('catatan', []);
            \Log::info('Catatan data to save: ' . json_encode($catatanData));

            foreach ($catatanData as $index => $data) {
                \Log::info("Processing catatan item {$index}: " . json_encode($data));

                // First, try to find existing record regardless of guru_id
                $existingRecord = CatatanSiswa::where('student_id', $data['student_id'])
                    ->where('semester_id', $data['semester_id'])
                    ->where('kelas_id', $data['kelas_id'])
                    ->first();

                if ($existingRecord) {
                    // Update existing record
                    $schoolId = $this->getCurrentSchoolId($request);
                    $existingRecord->update([
                        'catatan' => $data['catatan'] ?? '',
                        'guru_id' => $guruId, // Update guru_id as well
                        'school_id' => $schoolId, // Update school_id
                    ]);
                    \Log::info("Updated existing catatan for student {$data['student_id']}");
                } else {
                    // Create new record
                    // Get current school_id
                    $schoolId = $this->getCurrentSchoolId($request);

                    CatatanSiswa::create([
                        'student_id' => $data['student_id'],
                        'semester_id' => $data['semester_id'],
                        'kelas_id' => $data['kelas_id'],
                        'catatan' => $data['catatan'] ?? '',
                        'guru_id' => $guruId,
                        'school_id' => $schoolId, // Tambah school_id
                    ]);
                    \Log::info("Created new catatan for student {$data['student_id']}");
                }
            }

            \Log::info('Successfully saved ' . count($catatanData) . ' catatan records');

            return response()->json([
                'success' => true,
                'message' => 'Catatan siswa berhasil disimpan',
                'saved_count' => count($catatanData)
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in bulkStore: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan catatan: ' . $e->getMessage()
            ], 500);
        }
    }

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
