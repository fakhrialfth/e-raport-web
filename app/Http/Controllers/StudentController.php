<?php

namespace App\Http\Controllers;

use App\Imports\StudentsImport;
use App\Models\Student;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use App\Http\Controllers\Traits\HasSchoolScope;

class StudentController extends Controller
{
    use HasSchoolScope;
    public function index(Request $request){
        $user = auth()->user();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelasQuery = ClassRoom::query();
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
            if ($user->teacher) {
                $kelasQuery = ClassRoom::where('wali_kelas_id', $user->teacher->id);
            } else {
                $kelas = collect();
            }
        }

        // Apply school scope
        if (isset($kelasQuery)) {
            $kelas = $this->applySchoolScope($kelasQuery, $request)->get();
        }

        $id_kelas = $request->query('id_kelas');

        // Validate if user has access to requested class
        if ($id_kelas && !$user->isAdmin()) {
            $hasAccess = $kelas->contains('id', $id_kelas);
            if (!$hasAccess) {
                abort(403, 'Unauthorized action.');
            }
        }

        // Save selected class to session for use in other methods
        if ($id_kelas) {
            session(['selected_kelas' => $id_kelas]);
        }

        $students = collect(); // default kosong
        if ($id_kelas) {
            $query = Student::with('classRoom')
                ->where('id_kelas', $id_kelas);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $students = $query->orderBy('nama_siswa', 'asc')
                ->get()
                ->map(function ($student) {
                    $student->foto_url = $student->fotoUrl;
                    return $student;
                });
        }

        return Inertia::render('Students/Index', [
            'kelas' => $kelas,
            'students' => $students,
            'selected_kelas' => $id_kelas,
        ]);
    }

    public function import(Request $request){
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv|max:10240' // max 10MB
        ], [
            'file.required' => 'File Excel wajib dipilih',
            'file.mimes' => 'Format file tidak valid. Gunakan file Excel (.xlsx, .xls, atau .csv)',
            'file.max' => 'Ukuran file terlalu besar. Maksimal 10MB'
        ]);

        try {
            // Get current school
            $schoolId = $this->getCurrentSchoolId($request);

            if (!$schoolId) {
                return redirect()->back()
                    ->withErrors(['import_errors' => ['Sekolah tidak ditemukan']])
                    ->with('error', 'Terjadi kesalahan, silakan login kembali.');
            }

            // Create import instance with school_id
            $import = new StudentsImport($schoolId);

            // Read the file first to check structure
            try {
                $dataArray = Excel::toArray($import, $request->file('file'));

                if (empty($dataArray) || empty($dataArray[0])) {
                    return redirect()->back()
                        ->withErrors(['import_errors' => ['File kosong atau tidak dapat dibaca']])
                        ->with('error', 'Format Excel tidak sesuai, harap periksa kembali file Anda.');
                }
            } catch (\Exception $e) {
                \Log::error('Excel toArray error: ' . $e->getMessage());
                return redirect()->back()
                    ->withErrors(['import_errors' => ['Error reading Excel file: ' . $e->getMessage()]])
                    ->with('error', 'Format file tidak valid. Gunakan file Excel (.xlsx atau .xls).');
            }

            // Flexible validation - check if file has any data
            $totalRows = count($dataArray[0]);

            // Only fail if file is completely empty
            if ($totalRows === 0) {
                return redirect()->back()
                    ->withErrors(['import_errors' => ['File kosong']])
                    ->with('error', 'File Excel kosong. Tambahkan data siswa.');
            }

            // If columns are valid, proceed with import
            Excel::import($import, $request->file('file'));

            // Get import statistics
            $importedCount = $import->getImportedCount();
            $warnings = $import->getImportWarnings();

            // Check if there are validation errors
            if ($import->hasErrors()) {
                $errors = $import->getImportErrors();

                // Log untuk debugging
                \Log::error('Import validation errors:', $errors);

                return redirect()->back()
                    ->withErrors(['import_errors' => $errors])
                    ->with('error', 'Terjadi kesalahan saat import data. Silakan periksa kembali file Anda.');
            }

            // Check if no data was imported successfully
            if ($importedCount === 0) {
                return redirect()->back()
                    ->withErrors(['import_errors' => $warnings])
                    ->with('error', 'Tidak ada data siswa yang berhasil diimport. Pastikan data yang Anda masukkan sesuai dan lengkap.');
            }

            // Get the current selected class from query parameter or session
            $selectedKelas = $request->query('id_kelas') ?? session('selected_kelas');

            // Prepare success message with details
            $message = "Berhasil mengimport {$importedCount} data siswa";
            // if (!empty($warnings)) {
            //     $message .= " (" . count($warnings) . " baris dilewati karena data tidak lengkap)";
            // }

            return redirect()->route('students.index', ['id_kelas' => $selectedKelas])->with('message', $message);

        } catch (\Maatwebsite\Excel\Validators\ValidationException $e) {
            $errors = [];
            foreach ($e->failures() as $failure) {
                $row = $failure->row();
                $errorMessage = $failure->errors()[0];
                $errors[] = "Baris " . $row . ": " . $errorMessage;
            }

            // Log untuk debugging
            \Log::error('Validation exception errors:', $errors);

            return redirect()->back()
                ->withErrors(['import_errors' => $errors])
                ->with('error', 'Validasi data gagal. Silakan periksa kembali file Anda.');

        } catch (\Exception $e) {
            // Log untuk debugging
            \Log::error('Import error: ' . $e->getMessage());
            \Log::error('Stack trace: ' . $e->getTraceAsString());

            // Handle other exceptions like missing columns, format issues, etc.
            $errorMessage = 'Terjadi kesalahan saat memproses file: ' . $e->getMessage();

            // Check for common Excel errors
            if (strpos($e->getMessage(), 'heading') !== false) {
                $errorMessage = 'Format file tidak valid. Pastikan file memiliki header/kolom yang benar sesuai template.';
            } elseif (strpos($e->getMessage(), 'column') !== false) {
                $errorMessage = 'Kolom yang diperlukan tidak ditemukan. Pastikan file memiliki semua kolom yang diperlukan: nama_siswa, id_kelas, nisn, tempat_lahir, tanggal_lahir.';
            } elseif (strpos($e->getMessage(), 'Undefined index') !== false) {
                // Extract the column name from the error
                preg_match('/Undefined index: ([^\s]+)/', $e->getMessage(), $matches);
                $columnName = $matches[1] ?? 'kolom yang tidak diketahui';
                $errorMessage = "Kolom '{$columnName}' tidak ditemukan di file Excel. Pastikan semua kolom required ada: nama_siswa, id_kelas, nisn, tempat_lahir, tanggal_lahir.";
            }

            return redirect()->back()
                ->withErrors(['import_errors' => [$errorMessage, "Detail error: " . $e->getMessage()]])
                ->with('error', 'Gagal memproses file Excel. Silakan periksa format file Anda.');
        }
    }

    public function downloadFormat(Request $request)
    {
        try {
            // Get selected class from query parameter or session
            $selectedKelas = $request->query('id_kelas') ?? session('selected_kelas');

            // Get class info for filename and data
            $kelasInfo = null;
            if ($selectedKelas) {
                $kelasInfo = ClassRoom::find($selectedKelas);
            }

            // Create dynamic filename based on class
            if ($kelasInfo) {
                $filename = 'format_import_siswa_kelas_' . $kelasInfo->nama_kelas . '-' . $kelasInfo->sub_kelas . '.xlsx';
            } else {
                $filename = 'format_import_siswa'.'.xlsx';
            }

            // Create inline export class to avoid namespace issues
            $export = new class($selectedKelas) implements FromArray, WithHeadings, WithTitle {
                private $selectedKelas;

                public function __construct($selectedKelas)
                {
                    $this->selectedKelas = $selectedKelas;
                }

                public function array(): array
                {
                    // Return sample data with selected class ID pre-filled
                    $sampleData = [];

                    // Add 5 sample rows with the selected class ID
                    for ($i = 1; $i <= 5; $i++) {
                        $sampleData[] = [
                            'nama_siswa' => '',
                            'id_kelas' => $this->selectedKelas ?? '',
                            'nisn' => '',
                            'tempat_lahir' => '',
                            'tanggal_lahir' => '',
                            'panggilan' => '',
                            'jenis_kelamin' => '',
                            'tinggi' => '',
                            'berat' => '',
                            'agama' => '',
                            'anak_ke' => '',
                            'nama_ayah' => '',
                            'nama_ibu' => '',
                            'no_hp' => '',
                            'pekerjaan_ayah' => '',
                            'pekerjaan_ibu' => '',
                            'alamat' => '',
                            'desa' => '',
                            'kecamatan' => '',
                            'kabupaten' => '',
                            'provinsi' => '',
                        ];
                    }

                    return $sampleData;
                }

                public function headings(): array
                {
                    return [
                        'nama_siswa',
                        'id_kelas',
                        'nisn',
                        'tempat_lahir',
                        'tanggal_lahir',
                        'panggilan',
                        'jenis_kelamin',
                        'tinggi',
                        'berat',
                        'agama',
                        'anak_ke',
                        'nama_ayah',
                        'nama_ibu',
                        'no_hp',
                        'pekerjaan_ayah',
                        'pekerjaan_ibu',
                        'alamat',
                        'desa',
                        'kecamatan',
                        'kabupaten',
                        'provinsi',
                    ];
                }

                public function title(): string
                {
                    return 'Format Import Siswa';
                }
            };

            return Excel::download($export, $filename);
        } catch (\Exception $e) {
            \Log::error('Error downloading student format: ' . $e->getMessage());
            return redirect()->back()->with('error', 'Gagal mengunduh format file: ' . $e->getMessage());
        }
    }

    public function edit(Student $student, Request $request){
        $user = auth()->user();

        // Check authorization: admin bisa edit semua siswa, guru hanya siswa di kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $student->id_kelas != $user->teacher->classRooms->pluck('id')->first())) {
            abort(403, 'Unauthorized action.');
        }

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $query = ClassRoom::query();
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
            if ($user->teacher) {
                $query = ClassRoom::where('wali_kelas_id', $user->teacher->id);
            } else {
                $classRoom = collect();
            }
        }

        // Apply school scope
        if (isset($query)) {
            $classRoom = $this->applySchoolScope($query, $request)->get();
        }

        // Get selected_kelas from session or use student's current class
        $selected_kelas = session('selected_kelas') ?? $student->id_kelas;

        // Add foto_url to student data for frontend
        $student->foto_url = $student->fotoUrl;
        return Inertia::render('Students/Edit', [
            'student' => $student,
            'kelas'  => $classRoom,
            'selected_kelas' => $selected_kelas,
        ]);
    }
    public function update(Request $request, Student $student){
        $user = auth()->user();

        // Check authorization: admin bisa update semua siswa, guru hanya siswa di kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $student->id_kelas != $user->teacher->classRooms->pluck('id')->first())) {
            abort(403, 'Unauthorized action.');
        }

        $request->validate([
            'foto'           => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // max 2MB
            'nama_siswa'     => 'required|string|max:255',
            'id_kelas'       => 'required|exists:class_rooms,id',
            'tinggi'         => 'nullable|string|max:255',
            'berat'          => 'nullable|string|max:255',
            'panggilan'      => 'nullable|string|max:255',
            'nisn'           => 'required|string|max:255',
            'jenis_kelamin'  => 'nullable|string|max:255',
            'tempat_lahir'   => 'required|string|max:255',
            'tanggal_lahir'  => 'required|string|max:255',
            'agama'          => 'nullable|string|max:255',
            'anak_ke'        => 'nullable|integer|max:255',
            'nama_ayah'      => 'nullable|string|max:255',
            'nama_ibu'       => 'nullable|string|max:255',
            'no_hp'          => 'nullable|string|max:255',
            'pekerjaan_ayah' => 'nullable|string|max:255',
            'pekerjaan_ibu'  => 'nullable|string|max:255',
            'alamat'         => 'nullable|string|max:255',
            'desa'           => 'nullable|string|max:255',
            'kecamatan'      => 'nullable|string|max:255',
            'kabupaten'      => 'nullable|string|max:255',
            'provinsi'       => 'nullable|string|max:255',
        ], [
            'foto.image' => 'File foto harus berupa gambar.',
            'foto.mimes' => 'Format foto harus jpeg, png, atau jpg.',
            'foto.max' => 'Ukuran foto maksimal 2MB.',
            'nama_siswa.required' => 'Nama lengkap siswa wajib diisi.',
            'nama_siswa.max' => 'Nama lengkap siswa maksimal 255 karakter.',
            'id_kelas.required' => 'Kelas wajib dipilih.',
            'id_kelas.exists' => 'Kelas yang dipilih tidak valid.',
            'nisn.required' => 'NISN wajib diisi.',
            'nisn.max' => 'NISN maksimal 255 karakter.',
            'tempat_lahir.required' => 'Tempat lahir wajib diisi.',
            'tempat_lahir.max' => 'Tempat lahir maksimal 255 karakter.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.max' => 'Tanggal lahir maksimal 255 karakter.',
            'anak_ke.integer' => 'Anak ke harus berupa angka.',
            'anak_ke.max' => 'Anak ke maksimal 255.',
        ]);

        // Handle photo upload
        $fotoPath = $student->foto; // Keep existing photo if no new photo uploaded
        if ($request->hasFile('foto')) {
            // Delete old photo if exists
            if ($student->foto) {
                $oldPhotoPath = storage_path('app/public/' . $student->foto);
                if (file_exists($oldPhotoPath)) {
                    unlink($oldPhotoPath);
                }
            }

            // Upload new photo
            $foto = $request->file('foto');
            $fotoName = 'siswa_' . Str::random(10) . '_' . time() . '.' . $foto->getClientOriginalExtension();
            $fotoPath = $foto->storeAs('photos/students', $fotoName, 'public');
        }

        $student->update([
            'foto'           => $fotoPath,
            'nama_siswa'     => $request->input('nama_siswa'),
            'id_kelas'       => $request->input('id_kelas'),
            'tinggi'         => $request->input('tinggi'),
            'berat'          => $request->input('berat'),
            'panggilan'      => $request->input('panggilan'),
            'nisn'           => $request->input('nisn'),
            'jenis_kelamin'  => $request->input('jenis_kelamin'),
            'tempat_lahir'   => $request->input('tempat_lahir'),
            'tanggal_lahir'  => $request->input('tanggal_lahir'),
            'agama'          => $request->input('agama'),
            'anak_ke'        => $request->input('anak_ke'),
            'nama_ayah'      => $request->input('nama_ayah'),
            'nama_ibu'       => $request->input('nama_ibu'),
            'no_hp'          => $request->input('no_hp'),
            'pekerjaan_ayah' => $request->input('pekerjaan_ayah'),
            'pekerjaan_ibu'  => $request->input('pekerjaan_ibu'),
            'alamat'         => $request->input('alamat'),
            'desa'           => $request->input('desa'),
            'kecamatan'      => $request->input('kecamatan'),
            'kabupaten'      => $request->input('kabupaten'),
            'provinsi'       => $request->input('provinsi'),
        ]);

        // Use the updated class ID or fallback to selected class
        $redirectKelas = $student->id_kelas ?? session('selected_kelas');

        return redirect()->route('students.index', ['id_kelas' => $redirectKelas])->with('message', 'Siswa berhasil diupdate');
    }

    public function destroy(Student $student){
        $user = auth()->user();

        // Check authorization: admin bisa hapus semua siswa, guru hanya siswa di kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $student->id_kelas != $user->teacher->classRooms->pluck('id')->first())) {
            abort(403, 'Unauthorized action.');
        }

        $student->delete();

        // Use the deleted student's class or fallback to selected class
        $redirectKelas = $student->id_kelas ?? session('selected_kelas');

        return redirect()->route('students.index', ['id_kelas' => $redirectKelas])->with('message', 'Siswa berhasil dihapus');
    }
}
