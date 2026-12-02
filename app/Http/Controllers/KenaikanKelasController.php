<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Traits\ManagesKelasAccess;
use App\Models\ClassRoom;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class KenaikanKelasController extends Controller
{
    use ManagesKelasAccess;

    /**
     * Halaman kenaikan kelas (Kelas A -> B) dan kelulusan (Kelas B).
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $schoolId = $this->schoolIdFor($user);

        $kelas = $this->accessibleKelasQuery($user)
            ->orderBy('nama_kelas')
            ->orderBy('sub_kelas')
            ->get(['id', 'nama_kelas', 'sub_kelas']);

        $selectedKelasId = $request->query('kelas_id');
        $selectedKelas = null;
        $students = collect();
        $kelasTujuan = collect();

        if ($selectedKelasId) {
            $selectedKelas = $kelas->firstWhere('id', (int) $selectedKelasId);

            if (!$selectedKelas) {
                abort(403, 'Anda tidak memiliki akses ke kelas ini.');
            }

            $students = Student::aktif()
                ->where('school_id', $schoolId)
                ->where('id_kelas', $selectedKelas->id)
                ->orderBy('nama_siswa')
                ->get(['id', 'nama_siswa', 'nisn', 'jenis_kelamin', 'tempat_lahir', 'tanggal_lahir']);

            if ($selectedKelas->isTingkatA()) {
                $kelasTujuan = ClassRoom::tingkat(ClassRoom::TINGKAT_B)
                    ->where('school_id', $schoolId)
                    ->orderBy('sub_kelas')
                    ->get(['id', 'nama_kelas', 'sub_kelas']);
            }
        }

        return Inertia::render('KenaikanKelas/Index', [
            'kelas' => $kelas,
            'selected_kelas' => $selectedKelas,
            'students' => $students,
            'kelas_tujuan' => $kelasTujuan,
            'today' => now()->toDateString(),
        ]);
    }

    /**
     * Naikkan siswa dari Kelas A ke Kelas B.
     */
    public function naik(Request $request)
    {
        $validated = $request->validate([
            'kelas_asal_id' => 'required|integer',
            'kelas_tujuan_id' => 'required|integer',
            'student_ids' => 'required|array|min:1',
            'student_ids.*' => 'integer|distinct',
        ], [
            'kelas_tujuan_id.required' => 'Kelas tujuan wajib dipilih.',
            'student_ids.required' => 'Pilih minimal satu siswa.',
            'student_ids.min' => 'Pilih minimal satu siswa.',
        ]);

        $user = $request->user();
        $schoolId = $this->schoolIdFor($user);
        $kelasAsal = $this->findAccessibleKelasOrFail($user, $validated['kelas_asal_id']);

        if (!$kelasAsal->isTingkatA()) {
            return back()->with('error', 'Naik kelas hanya dapat dilakukan dari Kelas A.');
        }

        $kelasTujuan = ClassRoom::where('school_id', $schoolId)->find($validated['kelas_tujuan_id']);

        if (!$kelasTujuan || !$kelasTujuan->isTingkatB()) {
            return back()->with('error', 'Kelas tujuan harus Kelas B di sekolah yang sama.');
        }

        $studentIds = $validated['student_ids'];

        if (!$this->allStudentsInKelas($studentIds, $kelasAsal, $schoolId)) {
            return back()->with('error', 'Sebagian siswa yang dipilih tidak valid atau bukan siswa aktif di kelas ini.');
        }

        DB::transaction(function () use ($studentIds, $kelasTujuan) {
            Student::whereIn('id', $studentIds)->update(['id_kelas' => $kelasTujuan->id]);
        });

        return redirect()
            ->route('kenaikan-kelas.index', ['kelas_id' => $kelasAsal->id])
            ->with('message', count($studentIds) . " siswa berhasil naik ke Kelas {$kelasTujuan->nama_kelas}-{$kelasTujuan->sub_kelas}.");
    }

    /**
     * Luluskan siswa Kelas B.
     */
    public function lulus(Request $request)
    {
        $validated = $request->validate([
            'kelas_id' => 'required|integer',
            'tanggal_lulus' => 'required|date',
            'student_ids' => 'required|array|min:1',
            'student_ids.*' => 'integer|distinct',
        ], [
            'tanggal_lulus.required' => 'Tanggal lulus wajib diisi.',
            'tanggal_lulus.date' => 'Format tanggal lulus tidak valid.',
            'student_ids.required' => 'Pilih minimal satu siswa.',
            'student_ids.min' => 'Pilih minimal satu siswa.',
        ]);

        $user = $request->user();
        $schoolId = $this->schoolIdFor($user);
        $kelas = $this->findAccessibleKelasOrFail($user, $validated['kelas_id']);

        if (!$kelas->isTingkatB()) {
            return back()->with('error', 'Kelulusan hanya dapat dilakukan untuk siswa Kelas B.');
        }

        $studentIds = $validated['student_ids'];

        if (!$this->allStudentsInKelas($studentIds, $kelas, $schoolId)) {
            return back()->with('error', 'Sebagian siswa yang dipilih tidak valid atau bukan siswa aktif di kelas ini.');
        }

        DB::transaction(function () use ($studentIds, $validated) {
            Student::whereIn('id', $studentIds)->update([
                'status' => Student::STATUS_LULUS,
                'tanggal_lulus' => $validated['tanggal_lulus'],
            ]);
        });

        return redirect()
            ->route('kenaikan-kelas.index', ['kelas_id' => $kelas->id])
            ->with('message', count($studentIds) . ' siswa berhasil diluluskan dan dipindahkan ke Daftar Alumni.');
    }

    /**
     * Pastikan semua siswa aktif, berada di kelas tersebut, dan milik sekolah yang sama.
     */
    private function allStudentsInKelas(array $studentIds, ClassRoom $kelas, ?int $schoolId): bool
    {
        $count = Student::aktif()
            ->where('school_id', $schoolId)
            ->where('id_kelas', $kelas->id)
            ->whereIn('id', $studentIds)
            ->count();

        return $count === count($studentIds);
    }
}
