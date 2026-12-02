<?php

namespace App\Http\Controllers;

use App\Models\ClassRoom;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Traits\HasSchoolScope;

class ClassRoomController extends Controller
{
    use HasSchoolScope;
    public function index(Request $request){
        $user = auth()->user();

        if ($user->isAdmin()) {
            // Admin bisa lihat semua kelas
            $query = ClassRoom::with(['waliKelas', 'guruPendamping', 'activeStudents']);
        } else {
            // Guru hanya bisa lihat kelas yang dia wakili
            if ($user->teacher) {
                $query = ClassRoom::with(['waliKelas', 'guruPendamping', 'activeStudents'])
                    ->where('wali_kelas_id', $user->teacher->id);
            } else {
                // Jika guru tidak terhubung dengan teacher data
                $kelas = collect();
            }
        }

        // Apply school scope
        if (isset($query)) {
            $this->applySchoolScope($query, $request);
            $kelas = $query->get();
        }

        $kelas = $kelas->map(function ($classRoom) {
            // Hitung jumlah siswa dari relasi students
            $classRoom->jumlah_siswa = $classRoom->activeStudents->count();
            return $classRoom;
        });

        return Inertia::render('ClassRoom/Index', compact('kelas'));
    }

    public function create(Request $request){
        $query = Teacher::query();
        $this->applySchoolScope($query, $request);
        $teachers = $query->get();
        return Inertia::render('ClassRoom/Create', compact('teachers'));
    }
    public function store(Request $request){
        try {
            $validated = $request->validate([
                'nama_kelas' => 'required|in:A,B',
                'sub_kelas' => 'required|string|max:255',
                'wali_kelas_id' => 'required|exists:teachers,id',
                'guru_pendamping_id' => 'nullable|exists:teachers,id'
            ], [
                'nama_kelas.required' => 'Tingkat kelas wajib dipilih (A atau B).',
                'nama_kelas.in' => 'Tingkat kelas harus A atau B.',
                'sub_kelas.required' => 'Sub kelas wajib diisi.',
                'sub_kelas.string' => 'Sub kelas harus berupa teks.',
                'sub_kelas.max' => 'Sub kelas maksimal 255 karakter.',
                'wali_kelas_id.required' => 'Wali kelas wajib dipilih.',
                'wali_kelas_id.exists' => 'Wali kelas yang dipilih tidak valid.',
                'guru_pendamping_id.exists' => 'Guru pendamping yang dipilih tidak valid.',
            ]);

            // Apply school scope
            $validated = $this->createWithSchool($request, $validated);

            ClassRoom::create($validated);
            return redirect()->route('class-room.index')->with('message', 'Kelas berhasil ditambahkan');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat menyimpan data kelas.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data kelas. Silakan coba lagi.');
        }
    }

    public function edit(ClassRoom $classRoom, Request $request){
        $user = auth()->user();

        // Check authorization: admin bisa edit semua kelas, guru hanya kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $classRoom->wali_kelas_id != $user->teacher->id)) {
            abort(403, 'Unauthorized action.');
        }

        $query = Teacher::query();
        $this->applySchoolScope($query, $request);
        $teachers = $query->get();
        // Load class dengan relasi untuk mendapatkan jumlah siswa
        $classRoom->load(['waliKelas', 'activeStudents']);
        // Hitung jumlah siswa
        $classRoom->jumlah_siswa = $classRoom->activeStudents->count();

        return Inertia::render('ClassRoom/Edit', [
            'kelas' => $classRoom,
            'teachers'  => $teachers,
        ]);
    }
    public function update(Request $request, ClassRoom $classRoom){
        $user = auth()->user();

        // Check authorization: admin bisa update semua kelas, guru hanya kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $classRoom->wali_kelas_id != $user->teacher->id)) {
            abort(403, 'Unauthorized action.');
        }

        try {
            $validated = $request->validate([
                'nama_kelas' => 'required|in:A,B',
                'sub_kelas' => 'required|string|max:255',
                'wali_kelas_id' => 'required|exists:teachers,id',
                'guru_pendamping_id' => 'nullable|exists:teachers,id'
            ], [
                'nama_kelas.required' => 'Tingkat kelas wajib dipilih (A atau B).',
                'nama_kelas.in' => 'Tingkat kelas harus A atau B.',
                'sub_kelas.required' => 'Sub kelas wajib diisi.',
                'sub_kelas.string' => 'Sub kelas harus berupa teks.',
                'sub_kelas.max' => 'Sub kelas maksimal 255 karakter.',
                'wali_kelas_id.required' => 'Wali kelas wajib dipilih.',
                'wali_kelas_id.exists' => 'Wali kelas yang dipilih tidak valid.',
                'guru_pendamping_id.exists' => 'Guru pendamping yang dipilih tidak valid.',
            ]);

            $classRoom->update($validated);
            return redirect()->route('class-room.index')->with('message', 'Kelas berhasil diupdate');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat mengupdate data kelas.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat mengupdate data kelas. Silakan coba lagi.');
        }
    }

    public function destroy(ClassRoom $classRoom){
        $user = auth()->user();

        // Check authorization: admin bisa hapus semua kelas, guru hanya kelas yang dia wakili
        if (!$user->isAdmin() && (!$user->teacher || $classRoom->wali_kelas_id != $user->teacher->id)) {
            abort(403, 'Unauthorized action.');
        }

        try {
            $classRoom->delete();
            return redirect()->route('class-room.index')->with('message', 'Kelas berhasil dihapus');
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == 23000) {
                return redirect()->route('class-room.index')
                    ->with('error', 'Tidak dapat menghapus kelas ini karena masih memiliki siswa atau alumni. Pindahkan atau hapus siswa terlebih dahulu.');
            }
            return redirect()->route('class-room.index')
                ->with('error', 'Terjadi kesalahan database saat menghapus data kelas.');
        } catch (\Exception $e) {
            return redirect()->route('class-room.index')
                ->with('error', 'Terjadi kesalahan saat menghapus data kelas. Silakan coba lagi.');
        }
    }
}
