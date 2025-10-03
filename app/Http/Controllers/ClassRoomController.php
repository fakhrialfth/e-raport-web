<?php

namespace App\Http\Controllers;

use App\Models\ClassRoom;
use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ClassRoomController extends Controller
{
    public function index(){
        $kelas = ClassRoom::with('waliKelas')->get(); // pakai relasi wali_kelas
        return Inertia::render('ClassRoom/Index', compact('kelas'));
    }

    public function create(){
        $teachers = Teacher::all();
        return Inertia::render('ClassRoom/Create', compact('teachers'));
    }
    public function store(Request $request){
        try {
            $validated = $request->validate([
                'nama_kelas' => 'required|string|max:255',
                'sub_kelas' => 'required|string|max:255',
                'jumlah_siswa' => 'nullable|integer',
                'wali_kelas_id' => 'required|exists:teachers,id'
            ], [
                'nama_kelas.required' => 'Nama kelas wajib diisi.',
                'nama_kelas.string' => 'Nama kelas harus berupa teks.',
                'nama_kelas.max' => 'Nama kelas maksimal 255 karakter.',
                'sub_kelas.required' => 'Sub kelas wajib diisi.',
                'sub_kelas.string' => 'Sub kelas harus berupa teks.',
                'sub_kelas.max' => 'Sub kelas maksimal 255 karakter.',
                'jumlah_siswa.integer' => 'Jumlah siswa harus berupa angka.',
                'wali_kelas_id.required' => 'Wali kelas wajib dipilih.',
                'wali_kelas_id.exists' => 'Wali kelas yang dipilih tidak valid.',
            ]);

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

    public function edit(ClassRoom $classRoom){
        $teachers = Teacher::all();
        return Inertia::render('ClassRoom/Edit', [
            'kelas' => $classRoom,
            'teachers'  => $teachers,
        ]);
    }
    public function update(Request $request, ClassRoom $classRoom){
        try {
            $validated = $request->validate([
                'nama_kelas' => 'required|string|max:255',
                'sub_kelas' => 'required|string|max:255',
                'jumlah_siswa' => 'nullable|integer',
                'wali_kelas_id' => 'required|exists:teachers,id'
            ], [
                'nama_kelas.required' => 'Nama kelas wajib diisi.',
                'nama_kelas.string' => 'Nama kelas harus berupa teks.',
                'nama_kelas.max' => 'Nama kelas maksimal 255 karakter.',
                'sub_kelas.required' => 'Sub kelas wajib diisi.',
                'sub_kelas.string' => 'Sub kelas harus berupa teks.',
                'sub_kelas.max' => 'Sub kelas maksimal 255 karakter.',
                'jumlah_siswa.integer' => 'Jumlah siswa harus berupa angka.',
                'wali_kelas_id.required' => 'Wali kelas wajib dipilih.',
                'wali_kelas_id.exists' => 'Wali kelas yang dipilih tidak valid.',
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
        try {
            $classRoom->delete();
            return redirect()->route('class-room.index')->with('message', 'Kelas berhasil dihapus');
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == 23000) {
                return redirect()->route('class-room.index')
                    ->with('error', 'Tidak dapat menghapus kelas ini karena masih memiliki siswa. Pindahkan atau hapus siswa terlebih dahulu.');
            }
            return redirect()->route('class-room.index')
                ->with('error', 'Terjadi kesalahan database saat menghapus data kelas.');
        } catch (\Exception $e) {
            return redirect()->route('class-room.index')
                ->with('error', 'Terjadi kesalahan saat menghapus data kelas. Silakan coba lagi.');
        }
    }
}
