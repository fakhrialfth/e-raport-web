<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\NilaiSiswa;
use App\Models\Semester;
use App\Models\ClassRoom;
use App\Models\CapaianPembelajaran;
use App\Models\SubCapaianPembelajaran;
use App\Models\Kehadiran;
use App\Models\School;
use App\Models\FotoKegiatanSiswa;
use App\Models\CatatanSiswa;
use App\Models\RaportTemplateSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;
use ZipArchive;
use Illuminate\Support\Facades\File;
use Carbon\Carbon;
use App\Http\Controllers\Traits\HasSchoolScope;

class RaportController extends Controller
{
    use HasSchoolScope;
    /**
     * Tampilkan halaman pemilihan semester dan kelas untuk cetak raport.
     */
    public function index(Request $request)
    {
        return $this->renderRaportPage($request, 'Raport/Index');
    }

    /**
     * Tampilkan halaman preview PDF.
     */
    public function preview(Request $request)
    {
        return $this->renderRaportPage($request, 'PreviewPdf/Index');
    }

    /**
     * Render halaman raport (index atau preview).
     */
    private function renderRaportPage(Request $request, $viewName)
    {
        $user = auth()->user();
        $semesterId = $request->get('semester_id');
        $kelasId = $request->get('kelas_id');

        // Ambil semua semester dan kelas untuk dropdown
        $semesters = Semester::orderBy('id', 'asc')->get();

        // Filter kelas berdasarkan role
        if ($user->isAdmin()) {
            $kelasQuery = ClassRoom::orderBy('nama_kelas', 'asc')->orderBy('sub_kelas', 'asc');
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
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

        // Jika kelas dan semester sudah dipilih, ambil data siswa
        $students = [];
        if ($semesterId && $kelasId) {
            $query = Student::aktif()->where('id_kelas', $kelasId)
                ->orderBy('nama_siswa', 'asc');

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $students = $query->get();
        }

        return Inertia::render($viewName, [
            'students' => $students,
            'semester_id' => $semesterId ? (int)$semesterId : null,
            'kelas_id' => $kelasId ? (int)$kelasId : null,
            'semesters' => $semesters,
            'kelas' => $kelas,
        ]);
    }

    /**
     * Download raport untuk siswa tertentu.
     */
    public function download($student_id)
    {
        return $this->generatePdf($student_id, true);
    }

    /**
     * Preview raport untuk siswa tertentu.
     */
    public function previewPdf($student_id)
    {
        return $this->generatePdf($student_id, false);
    }

    /**
     * Generate PDF untuk raport (download atau preview).
     */
    private function generatePdf($student_id, $download = true)
    {
        $user = auth()->user();
        $request = request();

        try {
            // Ambil parameter dari query string
            $semesterId = $request->get('semester_id');
            $kelasId = $request->get('kelas_id');

            // Check authorization for kelas access
            if ($kelasId && !$user->isAdmin()) {
                if (!$user->teacher || !$user->teacher->classRooms->contains('id', $kelasId)) {
                    abort(403, 'Unauthorized action.');
                }
            }

            // Debug logging
            \Log::info('PDF Generation started', [
                'student_id' => $student_id,
                'semester_id' => $semesterId,
                'kelas_id' => $kelasId,
                'download' => $download
            ]);

            if (!$semesterId || !$kelasId) {
                $error = 'Semester dan kelas harus dipilih terlebih dahulu.';
                \Log::error('PDF Generation failed: Missing parameters', [
                    'semester_id' => $semesterId,
                    'kelas_id' => $kelasId
                ]);
                return redirect()->back()->with('error', $error);
            }

            // Ambil data siswa
            $student = Student::findOrFail($student_id);
            \Log::info('Student data found', ['student' => $student->toArray()]);

            // Ambil data kelas dan semester
            $semester = Semester::findOrFail($semesterId);
            $kelas = ClassRoom::with('waliKelas')->findOrFail($kelasId);
            \Log::info('Semester and class data found', [
                'semester' => $semester->toArray(),
                'class' => $kelas->toArray()
            ]);

            // Ambil data capaian pembelajaran dengan sub capaian
            $query = CapaianPembelajaran::where('kelas_id', $kelasId)
                ->where('semester_id', $semesterId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $capaianPembelajaran = $query->with(['sub_capaian_pembelajaran' => function ($query) {
                    $query->orderBy('nama_sub_capaian', 'asc');
                }])
                ->orderBy('id', 'asc')
                ->get();

            // Ambil nilai siswa
            $query = NilaiSiswa::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $nilaiSiswa = $query->with('subCapaian')
                ->get();

            // Group nilai berdasarkan sub capaian pembelajaran
            $nilaiBySubCapaian = [];
            foreach ($nilaiSiswa as $nilai) {
                $nilaiBySubCapaian[$nilai->sub_capaian_id] = $nilai->status_capaian;
            }

            // Format data capaian pembelajaran dengan nilai
            $capaianData = [];
            foreach ($capaianPembelajaran as $capaian) {
                $subCapaianData = [];
                foreach ($capaian->sub_capaian_pembelajaran as $subCapaian) {
                    $status = $nilaiBySubCapaian[$subCapaian->id] ?? null;
                    $subCapaianData[] = [
                        'nama_sub_capaian' => $subCapaian->nama_sub_capaian,
                        'status_capaian' => $status,
                        'keterangan' => $this->getKeteranganStatus($status)
                    ];
                }
                $capaianData[] = [
                    'nama_capaian' => $capaian->nama_capaian,
                    'sub_capaian' => $subCapaianData
                ];
            }

            // Ambil data kehadiran siswa
            $query = Kehadiran::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $kehadiran = $query->first();

            // Ambil data profil sekolah
            $schoolId = $this->getCurrentSchoolId($request);
            $schoolProfile = School::find($schoolId);

            // Ambil data template setting raport
            $raportTemplateSetting = RaportTemplateSetting::where('school_id', $schoolId)->first();

            // Ambil data foto kegiatan siswa
            $fotoKegiatan = FotoKegiatanSiswa::where('siswa_id', $student_id)
                ->whereIn('nama_capaian_id', $capaianPembelajaran->pluck('id'))
                ->get()
                ->groupBy('nama_capaian_id');

            // Validate required data
            if (!$student) {
                throw new \Exception('Data siswa tidak ditemukan.');
            }
            if (!$semester) {
                throw new \Exception('Data semester tidak ditemukan.');
            }
            if (!$kelas) {
                throw new \Exception('Data kelas tidak ditemukan.');
            }

            // Ambil data catatan siswa
            $catatanSiswa = CatatanSiswa::forStudentSemesterKelas($student_id, $semesterId, $kelasId)
                ->with('teacher')
                ->first();

            // Siapkan data untuk PDF
            $data = [
                'student' => $student,
                'semester' => $semester,
                'kelas' => $kelas,
                'capaian_data' => $capaianData,
                'kehadiran' => $kehadiran,
                'catatan_siswa' => $catatanSiswa,
                'school_profile' => $schoolProfile,
                'raport_template_setting' => $raportTemplateSetting,
                'foto_kegiatan' => $fotoKegiatan,
                'tanggal_cetak' => Carbon::now('Asia/Jakarta')->format('d') . ' ' .
                ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Carbon::now('Asia/Jakarta')->format('n')-1] . ' ' .
                Carbon::now('Asia/Jakarta')->format('Y'),
                'tahun_ajaran' => $this->getTahunAjaran($semester, $request),
            ];

            \Log::info('Data prepared for PDF generation', [
                'data_keys' => array_keys($data),
                'student_name' => $student->nama_siswa,
                'semester_name' => $semester->nama_semester,
                'class_name' => $kelas->nama_kelas,
                'tahun_ajaran' => $data['tahun_ajaran'],
                'tanggal_cetak' => $data['tanggal_cetak']
            ]);

            // Generate PDF with error handling
            try {
                \Log::info('Starting PDF generation using DomPDF');
                $pdf = $this->renderRaportPdf($data);

                \Log::info('PDF options configured, generating content...');
            } catch (\Exception $e) {
                \Log::error('PDF Generation Error: ' . $e->getMessage(), [
                    'exception' => $e->getTraceAsString()
                ]);
                throw new \Exception('Gagal membuat PDF: ' . $e->getMessage());
            }

            if ($download) {
                // Download file dengan nama yang sesuai
                $filename = 'Raport_' . str_replace(' ', '_', $student->nama_siswa) . '_' . str_replace(' ', '_', $semester->nama_semester) . '.pdf';
                \Log::info('Downloading PDF', ['filename' => $filename]);
                return $pdf->download($filename);
            } else {
                // Stream PDF untuk preview di browser dengan proper headers
                \Log::info('Streaming PDF for preview');
                return response($pdf->output(), 200, [
                    'Content-Type' => 'application/pdf',
                    'Content-Disposition' => 'inline; filename="raport_preview.pdf"',
                    'Cache-Control' => 'no-store, no-cache, must-revalidate',
                    'Pragma' => 'no-cache',
                ]);
            }

        } catch (\Exception $e) {
            \Log::error('Error generating raport: ' . $e->getMessage(), [
                'exception' => $e->getTraceAsString(),
                'student_id' => $student_id,
                'semester_id' => $request->get('semester_id'),
                'kelas_id' => $request->get('kelas_id')
            ]);
            return redirect()->back()->with('error', 'Terjadi kesalahan saat membuat raport: ' . $e->getMessage());
        }
    }

    /**
     * Dapatkan keterangan status capaian.
     */
    private function getKeteranganStatus($status)
    {
        switch ($status) {
            case 'tercapai':
                return 'Anak sudah mampu mencapai perkembangan sesuai dengan harapan.';
            case 'perlu_ditingkatkan_guru':
                return 'Anak perlu bantuan dan stimulasi lebih lanjut dari guru di sekolah.';
            case 'perlu_ditingkatkan_orangtua':
                return 'Anak perlu bantuan dan stimulasi lebih lanjut dari orang tua di rumah.';
            default:
                return 'Anak belum dinilai.';
        }
    }

    /**
     * Download semua raport untuk siswa dalam kelas tertentu.
     */
    public function downloadAll(Request $request)
    {
        $user = auth()->user();

        try {
            $semesterId = $request->get('semester_id');
            $kelasId = $request->get('kelas_id');

            // Check authorization for kelas access
            if ($kelasId && !$user->isAdmin()) {
                if (!$user->teacher || !$user->teacher->classRooms->contains('id', $kelasId)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Unauthorized action.'
                    ], 403);
                }
            }

            \Log::info('Download All Raports started', [
                'semester_id' => $semesterId,
                'kelas_id' => $kelasId
            ]);

            if (!$semesterId || !$kelasId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Semester dan kelas harus dipilih terlebih dahulu.'
                ], 400);
            }

            // Ambil semua siswa di kelas tersebut
            $query = Student::aktif()->where('id_kelas', $kelasId)
                ->orderBy('nama_siswa', 'asc');

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $students = $query->get();

            if ($students->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Tidak ada siswa di kelas ini.'
                ], 404);
            }

            // Ambil data kelas dan semester untuk filename
            $semester = Semester::findOrFail($semesterId);
            $kelas = ClassRoom::findOrFail($kelasId);

            // Buat temporary directory untuk menyimpan PDF files
            $tempDir = storage_path('app/temp/raports_' . time());
            if (!File::exists($tempDir)) {
                File::makeDirectory($tempDir, 0755, true);
            }

            $pdfFiles = [];
            $generatedCount = 0;

            // Generate PDF untuk setiap siswa
            foreach ($students as $student) {
                try {
                    $pdfPath = $this->generatePdfFile($student->id, $semesterId, $kelasId, $tempDir);
                    if ($pdfPath) {
                        $pdfFiles[] = $pdfPath;
                        $generatedCount++;
                        \Log::info('PDF generated for student', ['student_id' => $student->id, 'student_name' => $student->nama_siswa]);
                    }
                } catch (\Exception $e) {
                    \Log::error('Failed to generate PDF for student', [
                        'student_id' => $student->id,
                        'student_name' => $student->nama_siswa,
                        'error' => $e->getMessage()
                    ]);
                    continue;
                }
            }

            if (empty($pdfFiles)) {
                // Clean up temp directory
                File::deleteDirectory($tempDir);

                return response()->json([
                    'success' => false,
                    'message' => 'Tidak ada raport yang berhasil dibuat.'
                ], 500);
            }

            // Buat ZIP file
            $zipFileName = 'raport_kelas_' . str_replace(' ', '_', $kelas->nama_kelas) . '_' . str_replace(' ', '_', $kelas->sub_kelas) . '_semester_' . str_replace(' ', '_', $semester->nama_semester) . '.zip';
            $zipPath = $tempDir . '/' . $zipFileName;

            $zip = new ZipArchive();
            if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
                foreach ($pdfFiles as $pdfFile) {
                    $fileName = basename($pdfFile);
                    $zip->addFile($pdfFile, $fileName);
                }
                $zip->close();
            } else {
                // Clean up temp directory
                File::deleteDirectory($tempDir);

                return response()->json([
                    'success' => false,
                    'message' => 'Gagal membuat file ZIP.'
                ], 500);
            }

            \Log::info('ZIP file created successfully', [
                'zip_path' => $zipPath,
                'total_files' => count($pdfFiles),
                'generated_count' => $generatedCount
            ]);

            // Return ZIP file for download
            return response()->download($zipPath, $zipFileName, [
                'Content-Type' => 'application/zip',
                'Content-Disposition' => 'attachment; filename="' . $zipFileName . '"'
            ])->deleteFileAfterSend(true);

        } catch (\Exception $e) {
            \Log::error('Error in downloadAll raports: ' . $e->getMessage(), [
                'exception' => $e->getTraceAsString(),
                'semester_id' => $request->get('semester_id'),
                'kelas_id' => $request->get('kelas_id')
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan saat mengunduh semua raport: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate PDF file dan return path.
     */
    private function generatePdfFile($student_id, $semesterId, $kelasId, $tempDir)
    {
        $request = request();

        try {
            // Ambil data siswa
            $student = Student::findOrFail($student_id);

            // Ambil data kelas dan semester
            $semester = Semester::findOrFail($semesterId);
            $kelas = ClassRoom::with('waliKelas')->findOrFail($kelasId);

            // Ambil data capaian pembelajaran dengan sub capaian
            $query = CapaianPembelajaran::where('kelas_id', $kelasId)
                ->where('semester_id', $semesterId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $capaianPembelajaran = $query->with(['sub_capaian_pembelajaran' => function ($query) {
                    $query->orderBy('nama_sub_capaian', 'asc');
                }])
                ->orderBy('id', 'asc')
                ->get();

            // Ambil nilai siswa
            $query = NilaiSiswa::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $nilaiSiswa = $query->with('subCapaian')
                ->get();

            // Group nilai berdasarkan sub capaian pembelajaran
            $nilaiBySubCapaian = [];
            foreach ($nilaiSiswa as $nilai) {
                $nilaiBySubCapaian[$nilai->sub_capaian_id] = $nilai->status_capaian;
            }

            // Format data capaian pembelajaran dengan nilai
            $capaianData = [];
            foreach ($capaianPembelajaran as $capaian) {
                $subCapaianData = [];
                foreach ($capaian->sub_capaian_pembelajaran as $subCapaian) {
                    $status = $nilaiBySubCapaian[$subCapaian->id] ?? null;
                    $subCapaianData[] = [
                        'nama_sub_capaian' => $subCapaian->nama_sub_capaian,
                        'status_capaian' => $status,
                        'keterangan' => $this->getKeteranganStatus($status)
                    ];
                }
                $capaianData[] = [
                    'nama_capaian' => $capaian->nama_capaian,
                    'sub_capaian' => $subCapaianData
                ];
            }

            // Ambil data kehadiran siswa
            $query = Kehadiran::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId);

            // Apply school scope
            $this->applySchoolScope($query, $request);

            $kehadiran = $query->first();

            // Ambil data profil sekolah
            $schoolId = $this->getCurrentSchoolId($request);
            $schoolProfile = School::find($schoolId);

            // Ambil data template setting raport
            $raportTemplateSetting = RaportTemplateSetting::where('school_id', $schoolId)->first();

            // Ambil data foto kegiatan siswa
            $fotoKegiatan = FotoKegiatanSiswa::where('siswa_id', $student_id)
                ->whereIn('nama_capaian_id', $capaianPembelajaran->pluck('id'))
                ->get()
                ->groupBy('nama_capaian_id');

            // Ambil data catatan siswa
            $catatanSiswa = CatatanSiswa::forStudentSemesterKelas($student_id, $semesterId, $kelasId)
                ->with('teacher')
                ->first();

            // Siapkan data untuk PDF
            $data = [
                'student' => $student,
                'semester' => $semester,
                'kelas' => $kelas,
                'capaian_data' => $capaianData,
                'kehadiran' => $kehadiran,
                'catatan_siswa' => $catatanSiswa,
                'school_profile' => $schoolProfile,
                'raport_template_setting' => $raportTemplateSetting,
                'foto_kegiatan' => $fotoKegiatan,
                'tanggal_cetak' => Carbon::now('Asia/Jakarta')->format('d') . ' ' .
                ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'][Carbon::now('Asia/Jakarta')->format('n')-1] . ' ' .
                Carbon::now('Asia/Jakarta')->format('Y'),
                'tahun_ajaran' => $this->getTahunAjaran($semester, $request),
            ];

            // Generate PDF
            $pdf = $this->renderRaportPdf($data);

            // Save PDF to temporary directory
            $filename = 'Raport_' . str_replace(' ', '_', $student->nama_siswa) . '_' . str_replace(' ', '_', $semester->nama_semester) . '.pdf';
            $filePath = $tempDir . '/' . $filename;

            $pdf->save($filePath);

            return $filePath;

        } catch (\Exception $e) {
            \Log::error('Error generating PDF file: ' . $e->getMessage(), [
                'student_id' => $student_id,
                'exception' => $e->getTraceAsString()
            ]);
            return null;
        }
    }

    /** Batas jumlah render ulang rapor untuk memindahkan sub capaian yang terpotong. */
    private const MAX_RENDER_RAPORT = 3;

    /**
     * Render PDF rapor.
     *
     * Render pertama adalah percobaan: posisi halaman tiap sub capaian dicatat. Jika ada
     * sub capaian yang terpotong di antara dua halaman, PDF dirender ulang dengan sub capaian
     * tsb dipindah ke awal halaman berikutnya (lihat $renderNarasi di raport/pdf.blade.php).
     * Diulang maksimal MAX_RENDER_RAPORT kali karena pemindahan bisa menggeser isi berikutnya.
     * PDF yang dikembalikan sudah dirender (download/save/output tidak merender ulang).
     */
    private function renderRaportPdf(array $data): \Barryvdh\DomPDF\PDF
    {
        $breaks = [];

        for ($percobaan = 1; ; $percobaan++) {
            $pdf = Pdf::loadView('raport.pdf', $data + ['narasi_breaks' => $breaks])
                ->setPaper('A4', 'portrait')
                ->setOptions([
                    'isRemoteEnabled' => true,
                    'isHtml5ParserEnabled' => true,
                    'defaultFont' => 'Times New Roman',
                    'dpi' => 96,
                    'enable_fontsubsetting' => true,
                    'fontHeightRatio' => 1.1,
                    'enable_php' => false,
                    'enable_javascript' => false,
                    'tempDir' => storage_path('app/temp'),
                ]);

            $halamanSubCapaian = [];
            \App\Helpers\PdfHelper::pasangCallbackRaport($pdf->getDomPDF(), $halamanSubCapaian);
            $pdf->render();

            $terpotong = array_keys(array_filter($halamanSubCapaian, fn ($hal) => $hal[0] !== $hal[1]));
            $baru = array_diff($terpotong, $breaks);

            if (empty($baru) || $percobaan >= self::MAX_RENDER_RAPORT) {
                if (!empty($baru)) {
                    \Log::warning('Rapor: masih ada sub capaian terpotong setelah ' . $percobaan . 'x render', ['sub_capaian' => array_values($baru)]);
                }
                return $pdf;
            }

            $breaks = array_values(array_unique(array_merge($breaks, $baru)));
        }
    }

    /**
     * Dapatkan tahun ajaran dari semester atau school profile.
     */
    private function getTahunAjaran($semester, $request = null)
    {
        \Log::info('Getting tahun ajaran', [
            'semester_id' => $semester?->id,
            'semester_tahun_ajaran' => $semester?->tahun_ajaran
        ]);

        // Prioritas 1: Gunakan tahun_ajaran dari semester jika ada
        if ($semester && $semester->tahun_ajaran) {
            \Log::info('Using tahun ajaran from semester: ' . $semester->tahun_ajaran);
            return $semester->tahun_ajaran;
        }

        // Prioritas 2: Gunakan tahun_ajaran dari school profile
        if (!$request) {
            $request = request();
        }
        $schoolId = $this->getCurrentSchoolId($request);
        $schoolProfile = \App\Models\School::find($schoolId);
        if ($schoolProfile && $schoolProfile->tahun_ajaran) {
            \Log::info('Using tahun ajaran from school profile: ' . $schoolProfile->tahun_ajaran);
            return $schoolProfile->tahun_ajaran;
        }

        // Fallback: Jika tidak ada di database, gunakan tahun sekarang + 1
        $currentYear = Carbon::now('Asia/Jakarta')->year;
        $nextYear = $currentYear + 1;
        $fallback = $currentYear . '/' . $nextYear;
        \Log::info('Using fallback tahun ajaran: ' . $fallback);
        return $fallback;
    }
}