<?php

namespace App\Http\Controllers;

use App\Models\NilaiSiswa;
use App\Models\Student;
use App\Models\SubCapaianPembelajaran;
use App\Models\CapaianPembelajaran;
use App\Models\Semester;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;

class NilaiSiswaController extends Controller
{
    /**
     * Tampilkan daftar nilai siswa per kelas dan semester.
     */
    public function index(Request $request)
    {
        $kelasId = $request->get('kelas_id');
        $semesterId = $request->get('semester_id');

        // Ambil semua semester dan kelas untuk dropdown
        $semesters = Semester::orderBy('id', 'asc')->get();
        $kelas = ClassRoom::orderBy('nama_kelas', 'asc')->orderBy('sub_kelas', 'asc')->get();

        // Jika kelas dan semester sudah dipilih, ambil data nilai
        if ($kelasId && $semesterId) {
            // Ambil semua siswa di kelas tersebut
            $students = Student::where('id_kelas', $kelasId)->get();

            // Ambil capaian pembelajaran yang sesuai dengan kelas & semester
            $capaians = CapaianPembelajaran::where('kelas_id', $kelasId)
                ->where('semester_id', $semesterId)
                ->with(['sub_capaian_pembelajaran' => function ($query) {
                    $query->orderBy('nama_sub_capaian', 'asc');
                }])
                ->orderBy('nama_capaian', 'asc')
                ->get();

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
                ->get();
        } else {
            $students = [];
            $subCapaians = [];
            $nilaiSiswa = [];
            $groupedCapaians = [];
        }

        return Inertia::render('Nilai/Index', [
            'students' => $students,
            'sub_capaians' => $subCapaians,
            'grouped_capaians' => $groupedCapaians ?? [],
            'nilai_siswa' => $nilaiSiswa,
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
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'sub_capaian_id' => 'required|exists:sub_capaian_pembelajaran,id',
            'tercapai' => 'required|boolean',
        ]);

        // Gunakan updateOrCreate agar tidak duplikat data
        $nilai = NilaiSiswa::updateOrCreate(
            [
                'student_id' => $validated['student_id'],
                'sub_capaian_id' => $validated['sub_capaian_id'],
            ],
            [
                'semester_id' => $request->get('semester_id'),
                'kelas_id' => $request->get('kelas_id'),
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
        $validated = $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'required|exists:class_rooms,id',
            'nilai' => 'required|array',
            'nilai.*.student_id' => 'required|exists:students,id',
            'nilai.*.sub_capaian_id' => 'required|exists:sub_capaian_pembelajaran,id',
            'nilai.*.tercapai' => 'required|boolean',
        ]);

        $results = [];
        foreach ($validated['nilai'] as $data) {
            $nilai = NilaiSiswa::updateOrCreate(
                [
                    'student_id' => $data['student_id'],
                    'sub_capaian_id' => $data['sub_capaian_id'],
                ],
                [
                    'semester_id' => $validated['semester_id'],
                    'kelas_id' => $validated['kelas_id'],
                    'tercapai' => $data['tercapai'],
                ]
            );
            $results[] = $nilai;
        }

        return response()->json([
            'message' => 'Nilai siswa berhasil disimpan.',
            'data' => $results,
        ]);
    }

    /**
     * Hapus nilai tertentu (opsional)
     */
    public function destroy($id)
    {
        $nilai = NilaiSiswa::findOrFail($id);
        $nilai->delete();

        return response()->json(['message' => 'Nilai siswa berhasil dihapus.']);
    }
}
