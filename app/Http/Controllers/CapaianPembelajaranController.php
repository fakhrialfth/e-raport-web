<?php

namespace App\Http\Controllers;

use App\Models\CapaianPembelajaran;
use App\Models\Semester;
use App\Models\ClassRoom;
use App\Imports\CapaianPembelajaranImport;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use App\Http\Controllers\Traits\HasSchoolScope;

class CapaianPembelajaranController extends Controller
{
    use HasSchoolScope;
    public function index(Request $request){
        $user = auth()->user();
        $semesterId = $request->query('semester_id');
        $kelasId = $request->query('kelas_id');
        $semesters = Semester::orderBy('nama_semester')->get();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelasQuery = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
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

        $capaianPembelajaran = collect();

        // Only show data if BOTH semester and kelas are selected
        if ($semesterId && $kelasId) {
            $query = CapaianPembelajaran::with(['semester', 'classRoom', 'sub_capaian_pembelajaran'])
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId)
                ->orderBy('id');

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $capaianPembelajaran = $query->get();
        }

        return Inertia::render('CapaianPembelajaran/Index', [
            'semesters' => $semesters,
            'kelas' => $kelas,
            'capaianPembelajaran' => $capaianPembelajaran,
            'selected_semester' => $semesterId,
            'selected_kelas' => $kelasId,
        ]);
    }

    public function create(Request $request){
        $user = auth()->user();
        $semesterId = $request->query('semester_id');
        $kelasId = $request->query('kelas_id');
        $semesters = Semester::orderBy('nama_semester')->get();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelasQuery = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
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

        return Inertia::render('CapaianPembelajaran/Create', [
            'semesters' => $semesters,
            'kelas' => $kelas,
            'selected_semester' => $semesterId,
            'selected_kelas' => $kelasId,
        ]);
    }

    public function store(Request $request){
        $user = auth()->user();

        // Check authorization: if kelas_id is provided, verify user has access
        if ($request->kelas_id && !$user->isAdmin()) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $request->kelas_id)) {
                abort(403, 'Unauthorized action.');
            }
        }

        $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'nullable|exists:class_rooms,id',
            'nama_capaian' => [
                'required',
                'string',
                'max:1000',
                // Unique per semester and kelas combination
                function ($attribute, $value, $fail) use ($request) {
                    $existingCapaian = CapaianPembelajaran::where('nama_capaian', $value)
                        ->where('semester_id', $request->semester_id)
                        ->where('kelas_id', $request->kelas_id)
                        ->first();

                    if ($existingCapaian) {
                        $fail('Nama capaian pembelajaran sudah ada untuk semester dan kelas ini.');
                    }
                }
            ],
            'sub_capaian' => 'nullable|array|max:100',
            'sub_capaian.*' => 'nullable|string|max:1000'
        ], [
            'semester_id.required' => 'Semester wajib dipilih.',
            'semester_id.exists' => 'Semester tidak valid.',
            'kelas_id.exists' => 'Kelas tidak valid.',
            'nama_capaian.required' => 'Nama capaian pembelajaran wajib diisi.',
            'nama_capaian.string' => 'Nama capaian pembelajaran harus berupa teks.',
            'nama_capaian.max' => 'Nama capaian pembelajaran maksimal 1000 karakter.',
            'sub_capaian.max' => 'Maksimal 100 sub capaian pembelajaran yang diperbolehkan.',
            'sub_capaian.*.string' => 'Nama sub capaian pembelajaran harus berupa teks.',
            'sub_capaian.*.max' => 'Nama sub capaian pembelajaran maksimal 1000 karakter.'
        ]);

        // Apply school scope
        $data = $this->createWithSchool($request, [
            'semester_id' => $request->semester_id,
            'kelas_id' => $request->kelas_id,
            'nama_capaian' => $request->nama_capaian
        ]);

        $capaianPembelajaran = CapaianPembelajaran::create($data);

        // Handle sub capaian pembelajaran
        if ($request->has('sub_capaian')) {
            foreach ($request->sub_capaian as $subCapaian) {
                if (!empty(trim($subCapaian))) {
                    $capaianPembelajaran->sub_capaian_pembelajaran()->create([
                        'nama_sub_capaian' => trim($subCapaian)
                    ]);
                }
            }
        }

        return redirect()->route('capaian-pembelajaran.index', ['semester_id' => $request->semester_id, 'kelas_id' => $request->kelas_id])
            ->with('message', 'Capaian pembelajaran berhasil ditambahkan');
    }

    public function import(Request $request)
    {
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv|max:10240' // Max 10MB
        ], [
            'file.required' => 'File wajib diupload.',
            'file.mimes' => 'File harus berformat Excel (.xlsx, .xls, .csv)',
            'file.max' => 'File maksimal 10MB'
        ]);

        try {
            // Check if file is actually uploaded
            if (!$request->hasFile('file') || !$request->file('file')->isValid()) {
                return redirect()->back()
                    ->with('error', 'File tidak valid atau gagal diupload')
                    ->withInput();
            }

            // Check file size
            $fileSize = $request->file('file')->getSize();
            if ($fileSize > 10 * 1024 * 1024) { // 10MB
                return redirect()->back()
                    ->with('error', 'Ukuran file terlalu besar. Maksimal 10MB')
                    ->withInput();
            }

            // Get current school
            $schoolId = $this->getCurrentSchoolId($request);

            if (!$schoolId) {
                return redirect()->back()
                    ->with('error', 'Terjadi kesalahan, silakan login kembali.')
                    ->withInput();
            }

            $import = new CapaianPembelajaranImport($schoolId);
            Excel::import($import, $request->file('file'));

            // Get import statistics
            $successCount = $import->getSuccessCount() ?? 0;
            $errorCount = $import->getErrorCount() ?? 0;

            // Get the current selected semester and class from query parameter
            $selectedSemester = $request->query('semester_id');
            $selectedKelas = $request->query('kelas_id');

            if ($successCount > 0) {
                $message = "Berhasil mengimport {$successCount} data capaian pembelajaran";
                if ($errorCount > 0) {
                    $message .= " ({$errorCount} data dilewati karena error)";
                }
                return redirect()->route('capaian-pembelajaran.index', [
                    'semester_id' => $selectedSemester,
                    'kelas_id' => $selectedKelas
                ])->with('message', $message);
            } else {
                return redirect()->back()
                    ->with('error', 'Tidak ada capaian pembelajaran yang berhasil diimport. Pastikan data yang Anda masukkan sesuai dan lengkap.')
                    ->withInput();
            }

        } catch (\Maatwebsite\Excel\Validators\ValidationException $e) {
            return redirect()->back()
                ->with('error', 'Format Excel Tidak Sesuai, harap periksa kembali file Anda.')
                ->withInput();
        } catch (\Illuminate\Database\QueryException $e) {
            // Log the actual error for debugging
            \Log::error('Import QueryException: ' . $e->getMessage());
            \Log::error('SQL Error: ' . $e->getSql());

            // Check if it's a foreign key constraint error
            if (strpos($e->getMessage(), 'foreign key constraint') !== false) {
                return redirect()->back()
                    ->with('error', 'Error: Relasi data tidak valid. Pastikan semester_id dan kelas_id ada di database.')
                    ->withInput();
            }

            return redirect()->back()
                ->with('error', 'Database Error: ' . $e->getMessage())
                ->withInput();
        } catch (\Exception $e) {
            // Log the actual error for debugging
            \Log::error('Import Exception: ' . $e->getMessage());

            return redirect()->back()
                ->with('error', 'Error: ' . $e->getMessage())
                ->withInput();
        }
    }

    public function downloadFormat(Request $request)
    {
        try {
            // Get selected semester and class from query parameters
            $selectedSemester = $request->query('semester_id');
            $selectedKelas = $request->query('kelas_id');

            // Get info for filename
            $semesterInfo = null;
            $kelasInfo = null;

            if ($selectedSemester) {
                $semesterInfo = Semester::find($selectedSemester);
            }

            if ($selectedKelas) {
                $kelasInfo = ClassRoom::find($selectedKelas);
            }

            // Create dynamic filename based on semester and class
            if ($semesterInfo && $kelasInfo) {
                $filename = 'format_import_capaian_pembelajaran_' . $semesterInfo->nama_semester . '_kelas_' . $kelasInfo->nama_kelas . '-' . $kelasInfo->sub_kelas . '.xlsx';
            } elseif ($semesterInfo) {
                $filename = 'format_import_capaian_pembelajaran_' . $semesterInfo->nama_semester . '.xlsx';
            } else {
                $filename = 'format_import_capaian_pembelajaran.xlsx';
            }

            // Create inline export class to avoid namespace issues
            $export = new class($selectedSemester, $selectedKelas) implements FromArray, WithHeadings, WithTitle {
                private $selectedSemester;
                private $selectedKelas;

                public function __construct($selectedSemester, $selectedKelas)
                {
                    $this->selectedSemester = $selectedSemester;
                    $this->selectedKelas = $selectedKelas;
                }

                public function array(): array
                {
                    // Return sample data with selected semester and class IDs pre-filled
                    $sampleData = [];

                    // Add 5 sample rows with the selected IDs
                    for ($i = 1; $i <= 1; $i++) {
                        $sampleData[] = [
                            'nama_capaian' => '',
                            'semester_id' => $this->selectedSemester ?? '',
                            'kelas_id' => $this->selectedKelas ?? '',
                            'sub_capaian_1' => '',
                            'sub_capaian_2' => '',
                            'sub_capaian_3' => '',
                            'sub_capaian_4' => '',
                            'sub_capaian_5' => '',
                            'sub_capaian_6' => '',
                            'sub_capaian_7' => '',
                            'sub_capaian_8' => '',
                            'sub_capaian_9' => '',
                            'sub_capaian_10' => ''
                        ];
                    }

                    return $sampleData;
                }

                public function headings(): array
                {
                    return [
                        'nama_capaian',
                        'semester_id',
                        'kelas_id',
                        'sub_capaian_1',
                        'sub_capaian_2',
                        'sub_capaian_3',
                        'sub_capaian_4',
                        'sub_capaian_5',
                        'sub_capaian_6',
                        'sub_capaian_7',
                        'sub_capaian_8',
                        'sub_capaian_9',
                        'sub_capaian_10'
                    ];
                }

                public function title(): string
                {
                    return 'Format Import Capaian Pembelajaran';
                }
            };

            return Excel::download($export, $filename);
        } catch (\Exception $e) {
            \Log::error('Error downloading capaian pembelajaran format: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Gagal mengunduh format file: ' . $e->getMessage());
        }
    }

    public function edit(CapaianPembelajaran $capaianPembelajaran, Request $request){
        $user = auth()->user();

        // Check authorization: admin bisa edit semua capaian pembelajaran, guru hanya untuk kelas yang dia wakili
        if (!$user->isAdmin() && $capaianPembelajaran->kelas_id) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $capaianPembelajaran->kelas_id)) {
                abort(403, 'Unauthorized action.');
            }
        }

        $semesters = Semester::orderBy('nama_semester')->get();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelasQuery = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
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

        return Inertia::render('CapaianPembelajaran/Edit', [
            'capaianPembelajaran' => $capaianPembelajaran->load(['semester', 'classRoom', 'sub_capaian_pembelajaran']),
            'semesters' => $semesters,
            'kelas' => $kelas,
        ]);
    }
    public function update(Request $request, CapaianPembelajaran $capaianPembelajaran)
    {
        $user = auth()->user();

        // Check authorization: admin bisa update semua capaian pembelajaran, guru hanya untuk kelas yang dia wakili
        if (!$user->isAdmin() && $capaianPembelajaran->kelas_id) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $capaianPembelajaran->kelas_id)) {
                abort(403, 'Unauthorized action.');
            }
        }

        // Check authorization for new kelas_id if provided
        if ($request->kelas_id && !$user->isAdmin()) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $request->kelas_id)) {
                abort(403, 'Unauthorized action.');
            }
        }

        $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'nullable|exists:class_rooms,id',
            'nama_capaian' => [
                'required',
                'string',
                'max:1000',
                // Unique per semester and kelas combination (exclude current record)
                function ($attribute, $value, $fail) use ($request, $capaianPembelajaran) {
                    $existingCapaian = CapaianPembelajaran::where('nama_capaian', $value)
                        ->where('semester_id', $request->semester_id)
                        ->where('kelas_id', $request->kelas_id)
                        ->where('id', '!=', $capaianPembelajaran->id)
                        ->first();

                    if ($existingCapaian) {
                        $fail('Nama capaian pembelajaran sudah ada untuk semester dan kelas ini.');
                    }
                }
            ],
            'sub_capaian' => 'nullable|array|max:100',
            'sub_capaian.*' => 'nullable|string|max:1000'
        ], [
            'semester_id.required' => 'Semester wajib dipilih.',
            'semester_id.exists' => 'Semester tidak valid.',
            'kelas_id.exists' => 'Kelas tidak valid.',
            'nama_capaian.required' => 'Nama capaian pembelajaran wajib diisi.',
            'nama_capaian.string' => 'Nama capaian pembelajaran harus berupa teks.',
            'nama_capaian.max' => 'Nama capaian pembelajaran maksimal 1000 karakter.',
            'sub_capaian.max' => 'Maksimal 100 sub capaian pembelajaran yang diperbolehkan.',
            'sub_capaian.*.string' => 'Nama sub capaian pembelajaran harus berupa teks.',
            'sub_capaian.*.max' => 'Nama sub capaian pembelajaran maksimal 1000 karakter.'
        ]);

        $capaianPembelajaran->update([
            'semester_id' => $request->semester_id,
            'kelas_id' => $request->kelas_id,
            'nama_capaian' => $request->nama_capaian
        ]);

        // Handle sub capaian pembelajaran
        if ($request->has('sub_capaian')) {
            // Delete existing sub capaian
            $capaianPembelajaran->sub_capaian_pembelajaran()->delete();

            // Create new sub capaian
            foreach ($request->sub_capaian as $subCapaian) {
                if (!empty(trim($subCapaian))) {
                    $capaianPembelajaran->sub_capaian_pembelajaran()->create([
                        'nama_sub_capaian' => trim($subCapaian)
                    ]);
                }
            }
        }

        return redirect()->route('capaian-pembelajaran.index', ['semester_id' => $capaianPembelajaran->semester_id, 'kelas_id' => $capaianPembelajaran->kelas_id])
            ->with('message', 'Capaian pembelajaran berhasil diperbarui');
    }

    public function destroy(CapaianPembelajaran $capaianPembelajaran)
    {
        $user = auth()->user();

        // Check authorization: admin bisa hapus semua capaian pembelajaran, guru hanya untuk kelas yang dia wakili
        if (!$user->isAdmin() && $capaianPembelajaran->kelas_id) {
            if (!$user->teacher || !$user->teacher->classRooms->contains('id', $capaianPembelajaran->kelas_id)) {
                abort(403, 'Unauthorized action.');
            }
        }

        $semesterId = $capaianPembelajaran->semester_id;
        $kelasId = $capaianPembelajaran->kelas_id;
        $capaianPembelajaran->delete();

        return redirect()->route('capaian-pembelajaran.index', ['semester_id' => $semesterId, 'kelas_id' => $kelasId])
            ->with('message', 'Capaian pembelajaran berhasil dihapus');
    }
}
