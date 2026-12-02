<?php

namespace App\Http\Controllers;

use App\Models\NilaiSiswa;
use App\Models\Student;
use App\Models\SubCapaianPembelajaran;
use App\Models\CapaianPembelajaran;
use App\Models\Semester;
use App\Models\ClassRoom;
use App\Models\FotoKegiatanSiswa;
use App\Models\CatatanSiswa;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class NilaiSiswaController extends Controller
{
    use HasSchoolScope;
    /**
     * Tampilkan halaman input nilai per siswa dan capaian.
     */
    public function input(Request $request)
    {
        $user = auth()->user();
        $studentId = $request->get('student_id');
        $semesterId = $request->get('semester_id');
        $kelasId = $request->get('kelas_id');

        // Validate required parameters
        if (!$studentId || !$semesterId || !$kelasId) {
            abort(400, 'Parameter tidak lengkap');
        }

        // Validate if user has access to requested class
        if ($kelasId && !$user->isAdmin()) {
            $kelas = ClassRoom::where('id', $kelasId)
                ->when(!$user->isAdmin(), function ($query) use ($user) {
                    return $query->where('wali_kelas_id', $user->teacher->id);
                })
                ->first();

            if (!$kelas) {
                abort(403, 'Unauthorized action.');
            }
        }

        // Get student information
        $student = Student::find($studentId);
        if (!$student) {
            abort(404, 'Siswa tidak ditemukan');
        }

        // Get all capaian pembelajaran for this kelas and semester
        $capaians = CapaianPembelajaran::where('kelas_id', $kelasId)
            ->where('semester_id', $semesterId)
            ->with(['sub_capaian_pembelajaran' => function ($query) {
                $query->orderBy('nama_sub_capaian', 'asc');
            }])
            ->orderBy('id', 'asc')
            ->get();

        if ($capaians->isEmpty()) {
            abort(404, 'Capaian pembelajaran tidak ditemukan untuk kelas dan semester ini');
        }

        // Get semester information
        $semester = Semester::find($semesterId);
        if (!$semester) {
            abort(404, 'Semester tidak ditemukan');
        }

        // Get kelas information
        $kelas = ClassRoom::find($kelasId);
        if (!$kelas) {
            abort(404, 'Kelas tidak ditemukan');
        }

        // Get all sub_capaian_ids for this kelas and semester
        $allSubCapaianIds = $capaians->flatMap(function ($capaian) {
            return $capaian->sub_capaian_pembelajaran->pluck('id');
        });

        // Get existing nilai for this student and all capaians
        $nilaiSiswa = NilaiSiswa::where('student_id', $studentId)
            ->where('semester_id', $semesterId)
            ->where('kelas_id', $kelasId)
            ->whereIn('sub_capaian_id', $allSubCapaianIds)
            ->get();

        // Get existing photos for this student and all capaians
        $fotoKegiatan = FotoKegiatanSiswa::where('siswa_id', $studentId)
            ->whereIn('nama_capaian_id', $capaians->pluck('id'))
            ->get()
            ->map(function ($foto) {
                return [
                    'id' => $foto->id,
                    'siswa_id' => $foto->siswa_id,
                    'nama_capaian_id' => $foto->nama_capaian_id,
                    'path' => $foto->path,
                    'foto_url' => $foto->fotoUrl,
                ];
            });

        // Get existing catatan for this student
            $catatanSiswa = CatatanSiswa::forStudentSemesterKelas(
                $studentId,
                $semesterId,
                $kelasId
            )->with(['teacher'])
            ->first();

            return Inertia::render('Nilai/Input', [
                'student' => $student,
                'capaians' => $capaians,
                'semester' => $semester,
                'kelas' => $kelas,
                'nilai_siswa' => $nilaiSiswa,
                'foto_kegiatan' => $fotoKegiatan,
                'catatan_siswa' => $catatanSiswa,
            ]);
    }

    /**
     * Tampilkan daftar nilai siswa per kelas dan semester.
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        $kelasId = $request->get('kelas_id');
        $semesterId = $request->get('semester_id');

        // Ambil semua semester dan kelas untuk dropdown
        $semesters = Semester::orderBy('id', 'asc')->get();

        // Filter kelas berdasarkan role dan school
        if ($user->isAdmin()) {
            // Admin melihat semua kelas di sekolahnya
            $kelasQuery = ClassRoom::orderBy('nama_kelas', 'asc')->orderBy('sub_kelas', 'asc');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili di sekolahnya
            if ($user->teacher) {
                $kelasQuery = ClassRoom::where('wali_kelas_id', $user->teacher->id)
                    ->orderBy('nama_kelas', 'asc')
                    ->orderBy('sub_kelas', 'asc');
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

        // Jika kelas dan semester sudah dipilih, ambil data nilai
        if ($kelasId && $semesterId) {
            // Ambil semua siswa di kelas tersebut diurutkan berdasarkan nama
            $studentQuery = Student::aktif()->where('id_kelas', $kelasId)
                ->orderBy('nama_siswa', 'asc');

            // Apply school scope
            $students = $this->applySchoolScope($studentQuery, $request)->get();

            // Ambil capaian pembelajaran yang sesuai dengan kelas & semester
            $capaianQuery = CapaianPembelajaran::where('kelas_id', $kelasId)
                ->where('semester_id', $semesterId)
                ->with(['sub_capaian_pembelajaran' => function ($query) {
                    $query->orderBy('nama_sub_capaian', 'asc');
                }])
                ->orderBy('id', 'asc');

            // Apply school scope
            $capaians = $this->applySchoolScope($capaianQuery, $request)->get();

            // Format data untuk dikelompokkan per capaian pembelajaran
            $groupedCapaians = $capaians->map(function ($capaian) {
                return [
                    'id' => $capaian->id,
                    'nama_capaian' => $capaian->nama_capaian,
                    'sub_capaians' => $capaian->sub_capaian_pembelajaran->map(function ($sub) use ($capaian) {
                        return [
                            'id' => $sub->id,
                            'nama_sub_capaian' => $sub->nama_sub_capaian,
                            'capaian_pembelajaran_id' => $sub->capaian_pembelajaran_id,
                            'capaianPembelajaran' => [
                                'id' => $capaian->id,
                                'nama_capaian' => $capaian->nama_capaian,
                            ],
                        ];
                    }),
                ];
            });

            // Flatten sub_capaians untuk compatibility dengan frontend yang existing
            $subCapaians = $groupedCapaians->flatMap(function ($capaian) {
                return $capaian['sub_capaians'];
            });

            // Ambil nilai siswa jika sudah ada
            $nilaiSiswa = NilaiSiswa::whereIn('student_id', $students->pluck('id'))
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId)
                ->with(['subCapaian.capaianPembelajaran'])
                ->get();

            // Ambil foto kegiatan siswa jika sudah ada
            $fotoKegiatan = FotoKegiatanSiswa::whereIn('siswa_id', $students->pluck('id'))
                ->whereIn('nama_capaian_id', $capaians->pluck('id'))
                ->get()
                ->map(function ($foto) {
                    return [
                        'id' => $foto->id,
                        'siswa_id' => $foto->siswa_id,
                        'nama_capaian_id' => $foto->nama_capaian_id,
                        'path' => $foto->path,
                        'foto_url' => $foto->fotoUrl,
                    ];
                });

            // Group nilai siswa per student dan kumpulkan nama capaian yang sudah diinput
            $studentCapaians = $students->map(function ($student) use ($nilaiSiswa, $capaians) {
                // Get all unique capaian pembelajaran yang sudah diinput untuk student ini
                $inputtedCapaians = $nilaiSiswa
                    ->where('student_id', $student->id)
                    ->map(function ($nilai) {
                        return $nilai->subCapaian->capaianPembelajaran->nama_capaian ?? null;
                    })
                    ->filter() // Remove null values
                    ->unique() // Get unique values
                    ->values(); // Reset array keys

                return [
                    'student_id' => $student->id,
                    'inputted_capaians' => $inputtedCapaians->toArray(),
                    'inputted_count' => $inputtedCapaians->count(),
                    'total_capaians' => $capaians->count(),
                ];
            })->keyBy('student_id');
        } else {
            $students = [];
            $subCapaians = [];
            $nilaiSiswa = [];
            $groupedCapaians = [];
            $fotoKegiatan = [];
            $studentCapaians = [];
        }

        return Inertia::render('Nilai/Index', [
            'students' => $students,
            'sub_capaians' => $subCapaians,
            'grouped_capaians' => $groupedCapaians ?? [],
            'nilai_siswa' => $nilaiSiswa,
            'foto_kegiatan' => $fotoKegiatan,
            'student_capaians' => $studentCapaians ?? [],
            'kelas_id' => $kelasId ? (int)$kelasId : null,
            'semester_id' => $semesterId ? (int)$semesterId : null,
            'semesters' => $semesters,
            'kelas' => $kelas,
            'capaians' => $capaians ?? [],
        ]);
    }

    /**
     * Simpan atau update nilai siswa (create or update)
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

        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'sub_capaian_id' => 'required|exists:sub_capaian_pembelajaran,id',
            'tercapai' => 'required|boolean',
        ]);

        // Get current school_id
        $schoolId = $this->getCurrentSchoolId($request);

        // Gunakan updateOrCreate agar tidak duplikat data
        $nilai = NilaiSiswa::updateOrCreate(
            [
                'student_id' => $validated['student_id'],
                'sub_capaian_id' => $validated['sub_capaian_id'],
                'semester_id' => $request->get('semester_id'),
                'kelas_id' => $request->get('kelas_id'),
                'school_id' => $schoolId,
            ],
            [
                'tercapai' => $validated['tercapai'],
            ]
        );

        return response()->json([
            'message' => 'Nilai siswa berhasil disimpan atau diperbarui.',
            'data' => $nilai,
        ]);
    }

    /**
     * Simpan nilai siswa secara bulk
     */
    public function bulkStore(Request $request)
    {
        $user = auth()->user();

        // Check authorization for kelas access
        if ($request->get('kelas_id') && !$user->isAdmin()) {
            // Check if user is guru and has access to the class
            if (!$user->isGuru() || !$user->teacher) {
                abort(403, 'Unauthorized action.');
            }

            // Check if teacher is wali_kelas for this class
            $hasAccess = ClassRoom::where('id', $request->get('kelas_id'))
                ->where('wali_kelas_id', $user->teacher->id)
                ->exists();

            \Log::info('Teacher ID: ' . $user->teacher->id);
            \Log::info('Requested kelas_id: ' . $request->get('kelas_id'));
            \Log::info('Has access: ' . ($hasAccess ? 'Yes' : 'No'));

            if (!$hasAccess) {
                \Log::warning('Teacher ' . $user->teacher->id . ' tried to access kelas ' . $request->get('kelas_id') . ' but is not wali_kelas');
                abort(403, 'Unauthorized action.');
            }
        }

        try {
            // Debug log
            \Log::info('Bulk store called with method: ' . $request->method());
            \Log::info('Bulk store called with user: ' . ($user ? $user->email : 'No user'));
            \Log::info('Bulk store called with raw request data: ' . json_encode($request->all()));
            \Log::info('Request headers: ' . json_encode($request->headers->all()));
            \Log::info('CSRF token present: ' . ($request->header('X-CSRF-TOKEN') ? 'Yes' : 'No'));
            \Log::info('Session ID: ' . session()->getId());

            $validated = $request->validate([
                'semester_id' => 'required|exists:semesters,id',
                'kelas_id' => 'required|exists:class_rooms,id',
                'nilai' => 'required|array',
                'nilai.*.student_id' => 'required|exists:students,id',
                'nilai.*.sub_capaian_id' => 'required|exists:sub_capaian_pembelajaran,id',
                'nilai.*.status_capaian' => 'required|in:tercapai,perlu_ditingkatkan_guru,perlu_ditingkatkan_orangtua',
            ]);

            \Log::info('Bulk store validation passed with data: ', $validated);

            // Get current school_id
            $schoolId = $this->getCurrentSchoolId($request);

            // Get all existing nilai records for this student/semester/kelas
            $studentIds = collect($validated['nilai'])->pluck('student_id')->unique();
            $existingRecords = NilaiSiswa::where('semester_id', $validated['semester_id'])
                ->where('kelas_id', $validated['kelas_id'])
                ->where('school_id', $schoolId)
                ->whereIn('student_id', $studentIds)
                ->get();

            // Create a set of combinations that should exist (from frontend)
            $shouldBeExisting = [];
            foreach ($validated['nilai'] as $data) {
                $shouldBeExisting[] = $data['student_id'] . '-' . $data['sub_capaian_id'];
            }

            // Delete records that are not in the frontend data (unchecked items)
            foreach ($existingRecords as $record) {
                $key = $record->student_id . '-' . $record->sub_capaian_id;
                if (!in_array($key, $shouldBeExisting)) {
                    $record->delete();
                    \Log::info("Deleted unchecked record: {$key}");
                }
            }

            $results = [];
            foreach ($validated['nilai'] as $index => $data) {
                try {
                    \Log::info("Processing item {$index}: " . json_encode($data));

                    // Validate data exists in database
                    $studentExists = \DB::table('students')->where('id', $data['student_id'])->exists();
                    $subCapaianExists = \DB::table('sub_capaian_pembelajaran')->where('id', $data['sub_capaian_id'])->exists();
                    $semesterExists = \DB::table('semesters')->where('id', $validated['semester_id'])->exists();
                    $kelasExists = \DB::table('class_rooms')->where('id', $validated['kelas_id'])->exists();

                    \Log::info("Data validation: student={$studentExists}, sub_capaian={$subCapaianExists}, semester={$semesterExists}, kelas={$kelasExists}");

                    if (!$studentExists || !$subCapaianExists || !$semesterExists || !$kelasExists) {
                        throw new \Exception("Invalid reference data for item {$index}");
                    }

                    // Use updateOrCreate to prevent duplicates and preserve existing data
                    $nilai = NilaiSiswa::updateOrCreate(
                        [
                            'student_id' => $data['student_id'],
                            'sub_capaian_id' => $data['sub_capaian_id'],
                            'semester_id' => $validated['semester_id'],
                            'kelas_id' => $validated['kelas_id'],
                            'school_id' => $schoolId,
                        ],
                        [
                            'status_capaian' => $data['status_capaian'],
                        ]
                    );
                    $results[] = $nilai;

                    \Log::info("Successfully created/updated item {$index} with ID: {$nilai->id}");
                } catch (\Exception $e) {
                    \Log::error("Error creating NilaiSiswa at item {$index}: " . $e->getMessage());
                    \Log::error("Data: " . json_encode($data));
                    \Log::error("Trace: " . $e->getTraceAsString());
                    throw $e;
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'Nilai siswa berhasil disimpan.',
                'data' => $results,
                'session_id' => session()->getId(),
            ]);

        } catch (\Exception $e) {
            \Log::error('Bulk store error: ' . $e->getMessage());
            \Log::error('Request data: ' . json_encode($request->all()));
            \Log::error('Session ID: ' . session()->getId());
            \Log::error('CSRF Token: ' . ($request->header('X-CSRF-TOKEN') ?: 'None'));

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat menyimpan nilai: ' . $e->getMessage(),
                'error' => $e->getMessage(),
                'session_id' => session()->getId(),
                'debug_info' => [
                    'csrf_token_present' => $request->header('X-CSRF-TOKEN') ? true : false,
                    'session_id' => session()->getId(),
                    'user_authenticated' => auth()->check(),
                ]
            ], 500);
        }
    }

    /**
     * Hapus nilai tertentu (opsional)
     */
    public function destroy($id)
    {
        $nilai = NilaiSiswa::findOrFail($id);
        $nilai->delete();

        return response()->json([
                'success' => true,
                'message' => 'Nilai siswa berhasil dihapus.'
            ]);
    }
}
