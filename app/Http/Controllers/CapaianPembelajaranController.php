<?php

namespace App\Http\Controllers;

use App\Models\CapaianPembelajaran;
use App\Models\Semester;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CapaianPembelajaranController extends Controller
{
    public function index(Request $request){
        $semesterId = $request->query('semester_id');
        $kelasId = $request->query('kelas_id');
        $semesters = Semester::orderBy('nama_semester')->get();
        $kelas = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas')->get();

        $capaianPembelajaran = collect();
        if ($semesterId) {
            $query = CapaianPembelajaran::with(['semester', 'classRoom', 'sub_capaian_pembelajaran'])
                ->where('semester_id', $semesterId);

            if ($kelasId) {
                $query->where('kelas_id', $kelasId);
            }

            $capaianPembelajaran = $query->orderBy('nama_capaian')->get();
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
        $semesterId = $request->query('semester_id');
        $kelasId = $request->query('kelas_id');
        $semesters = Semester::orderBy('nama_semester')->get();
        $kelas = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas')->get();

        return Inertia::render('CapaianPembelajaran/Create', [
            'semesters' => $semesters,
            'kelas' => $kelas,
            'selected_semester' => $semesterId,
            'selected_kelas' => $kelasId,
        ]);
    }

    public function store(Request $request){
        $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'nullable|exists:class_rooms,id',
            'nama_capaian' => 'required|string|max:255',
            'sub_capaian' => 'nullable|array',
            'sub_capaian.*' => 'required|string|max:255'
        ], [
            'semester_id.required' => 'Semester wajib dipilih.',
            'semester_id.exists' => 'Semester tidak valid.',
            'kelas_id.exists' => 'Kelas tidak valid.',
            'nama_capaian.required' => 'Nama capaian pembelajaran wajib diisi.',
            'nama_capaian.string' => 'Nama capaian pembelajaran harus berupa teks.',
            'nama_capaian.max' => 'Nama capaian pembelajaran maksimal 255 karakter.',
            'sub_capaian.*.required' => 'Nama sub capaian pembelajaran wajib diisi.',
            'sub_capaian.*.string' => 'Nama sub capaian pembelajaran harus berupa teks.',
            'sub_capaian.*.max' => 'Nama sub capaian pembelajaran maksimal 255 karakter.'
        ]);

        $capaianPembelajaran = CapaianPembelajaran::create([
            'semester_id' => $request->semester_id,
            'kelas_id' => $request->kelas_id,
            'nama_capaian' => $request->nama_capaian
        ]);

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

    public function edit(CapaianPembelajaran $capaianPembelajaran){
        $semesters = Semester::orderBy('nama_semester')->get();
        $kelas = ClassRoom::orderBy('nama_kelas')->orderBy('sub_kelas')->get();

        return Inertia::render('CapaianPembelajaran/Edit', [
            'capaianPembelajaran' => $capaianPembelajaran->load(['semester', 'classRoom', 'sub_capaian_pembelajaran']),
            'semesters' => $semesters,
            'kelas' => $kelas,
        ]);
    }
    public function update(Request $request, CapaianPembelajaran $capaianPembelajaran)
    {
        $request->validate([
            'semester_id' => 'required|exists:semesters,id',
            'kelas_id' => 'nullable|exists:class_rooms,id',
            'nama_capaian' => 'required|string|max:255',
            'sub_capaian' => 'nullable|array',
            'sub_capaian.*' => 'required|string|max:255'
        ], [
            'semester_id.required' => 'Semester wajib dipilih.',
            'semester_id.exists' => 'Semester tidak valid.',
            'kelas_id.exists' => 'Kelas tidak valid.',
            'nama_capaian.required' => 'Nama capaian pembelajaran wajib diisi.',
            'nama_capaian.string' => 'Nama capaian pembelajaran harus berupa teks.',
            'nama_capaian.max' => 'Nama capaian pembelajaran maksimal 255 karakter.',
            'sub_capaian.*.required' => 'Nama sub capaian pembelajaran wajib diisi.',
            'sub_capaian.*.string' => 'Nama sub capaian pembelajaran harus berupa teks.',
            'sub_capaian.*.max' => 'Nama sub capaian pembelajaran maksimal 255 karakter.'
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
        $semesterId = $capaianPembelajaran->semester_id;
        $kelasId = $capaianPembelajaran->kelas_id;
        $capaianPembelajaran->delete();

        return redirect()->route('capaian-pembelajaran.index', ['semester_id' => $semesterId, 'kelas_id' => $kelasId])
            ->with('message', 'Capaian pembelajaran berhasil dihapus');
    }
}
