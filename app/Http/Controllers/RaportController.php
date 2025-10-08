<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\NilaiSiswa;
use App\Models\Semester;
use App\Models\ClassRoom;
use App\Models\CapaianPembelajaran;
use App\Models\SubCapaianPembelajaran;
use App\Models\Kehadiran;
use App\Models\SchoolProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Barryvdh\DomPDF\Facade\Pdf;

class RaportController extends Controller
{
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
        $semesterId = $request->get('semester_id');
        $kelasId = $request->get('kelas_id');

        // Ambil semua semester dan kelas untuk dropdown
        $semesters = Semester::orderBy('id', 'asc')->get();
        $kelas = ClassRoom::orderBy('nama_kelas', 'asc')->orderBy('sub_kelas', 'asc')->get();

        // Jika kelas dan semester sudah dipilih, ambil data siswa
        $students = [];
        if ($semesterId && $kelasId) {
            $students = Student::where('id_kelas', $kelasId)
                ->orderBy('nama_siswa', 'asc')
                ->get();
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
        try {
            // Ambil parameter dari query string
            $semesterId = request()->get('semester_id');
            $kelasId = request()->get('kelas_id');

            if (!$semesterId || !$kelasId) {
                return redirect()->back()->with('error', 'Semester dan kelas harus dipilih terlebih dahulu.');
            }

            // Ambil data siswa
            $student = Student::findOrFail($student_id);

            // Ambil data kelas dan semester
            $semester = Semester::findOrFail($semesterId);
            $kelas = ClassRoom::findOrFail($kelasId);

            // Ambil data capaian pembelajaran dengan sub capaian
            $capaianPembelajaran = CapaianPembelajaran::where('kelas_id', $kelasId)
                ->where('semester_id', $semesterId)
                ->with(['sub_capaian_pembelajaran' => function ($query) {
                    $query->orderBy('nama_sub_capaian', 'asc');
                }])
                ->orderBy('nama_capaian', 'asc')
                ->get();

            // Ambil nilai siswa
            $nilaiSiswa = NilaiSiswa::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId)
                ->with('subCapaian')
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
            $kehadiran = Kehadiran::where('student_id', $student_id)
                ->where('semester_id', $semesterId)
                ->where('kelas_id', $kelasId)
                ->first();

            // Ambil data profil sekolah
            $schoolProfile = SchoolProfile::first();

            // Siapkan data untuk PDF
            $data = [
                'student' => $student,
                'semester' => $semester,
                'kelas' => $kelas,
                'capaian_data' => $capaianData,
                'kehadiran' => $kehadiran,
                'school_profile' => $schoolProfile,
                'tanggal_cetak' => now()->format('d F Y'),
                'tahun_ajaran' => $this->getTahunAjaran($semester),
            ];

            // Generate PDF with error handling
            try {
                $pdf = Pdf::loadView('raport.pdf', $data);

                // Set paper orientation dan size
                $pdf->setPaper('A4', 'portrait');

                // Set options yang lebih stabil
                $pdf->setOptions([
                    'isRemoteEnabled' => true,
                    'isHtml5ParserEnabled' => true,
                    'defaultFont' => 'Times New Roman',
                    'dpi' => 96,
                    'enable_fontsubsetting' => true,
                    'fontHeightRatio' => 1.1,
                    'enable_php' => false,
                    'enable_javascript' => false,
                ]);
            } catch (\Exception $e) {
                \Log::error('PDF Generation Error: ' . $e->getMessage());
                throw new \Exception('Gagal membuat PDF: ' . $e->getMessage());
            }

            if ($download) {
                // Download file dengan nama yang sesuai
                $filename = 'Raport_' . str_replace(' ', '_', $student->nama_siswa) . '_' . str_replace(' ', '_', $semester->nama_semester) . '.pdf';
                return $pdf->download($filename);
            } else {
                // Stream PDF untuk preview di browser dengan proper headers
                return response($pdf->output(), 200, [
                    'Content-Type' => 'application/pdf',
                    'Content-Disposition' => 'inline; filename="raport_preview.pdf"',
                    'Cache-Control' => 'no-store, no-cache, must-revalidate',
                    'Pragma' => 'no-cache',
                ]);
            }

        } catch (\Exception $e) {
            \Log::error('Error generating raport: ' . $e->getMessage());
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
     * Dapatkan tahun ajaran dari semester.
     */
    private function getTahunAjaran($semester)
    {
        // Logic ini bisa disesuaikan dengan struktur data semester Anda
        // Misalnya, jika semester memiliki field tahun_ajaran
        return $semester->tahun_ajaran ?? '2024/2025';
    }
}