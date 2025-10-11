<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TeacherController extends Controller
{
    public function index(){
        $teachers = Teacher::with('classRooms')->get()->map(function ($teacher) {
            $teacher->wali_kelas_info = $teacher->classRooms->map(function ($classRoom) {
                return $classRoom->nama_kelas . ($classRoom->sub_kelas ? ' ' . $classRoom->sub_kelas : '');
            })->implode(', ');
            return $teacher;
        });
        return Inertia::render('Teachers/Index', compact('teachers'));
    }

    public function create(){
        return Inertia::render('Teachers/Create');
    }
    public function store(Request $request){
        try {
            $validated = $request->validate([
                'fhoto' => 'nullable|string|max:255',
                'nama_guru' => 'required|string|max:255',
                'nip' => 'nullable|string|max:255|unique:teachers,nip',
                'nuptk' => 'nullable|string|max:255|unique:teachers,nuptk',
                'email' => 'required|email|max:255|unique:teachers,email',
                'no_telp' => 'required|string|max:255',
                'alamat' => 'nullable|string|max:255',
                'tanggal_lahir' => 'nullable|date',
                'tempat_lahir' => 'nullable|string|max:255',
            ], [
                'nama_guru.required' => 'Nama guru wajib diisi.',
                'nama_guru.string' => 'Nama guru harus berupa teks.',
                'nama_guru.max' => 'Nama guru maksimal 255 karakter.',
                'nip.string' => 'NIP harus berupa teks.',
                'nip.max' => 'NIP maksimal 255 karakter.',
                'nip.unique' => 'NIP sudah terdaftar.',
                'nuptk.string' => 'NUPTK harus berupa teks.',
                'nuptk.max' => 'NUPTK maksimal 255 karakter.',
                'nuptk.unique' => 'NUPTK sudah terdaftar.',
                'email.required' => 'Email wajib diisi.',
                'email.email' => 'Format email tidak valid.',
                'email.max' => 'Email maksimal 255 karakter.',
                'email.unique' => 'Email sudah terdaftar.',
                'no_telp.required' => 'Nomor telepon wajib diisi.',
                'no_telp.string' => 'Nomor telepon harus berupa teks.',
                'no_telp.max' => 'Nomor telepon maksimal 255 karakter.',
                'alamat.string' => 'Alamat harus berupa teks.',
                'alamat.max' => 'Alamat maksimal 255 karakter.',
                'tanggal_lahir.date' => 'Format tanggal lahir tidak valid.',
                'tempat_lahir.string' => 'Tempat lahir harus berupa teks.',
                'tempat_lahir.max' => 'Tempat lahir maksimal 255 karakter.',
            ]);

            Teacher::create($validated);
            return redirect()->route('teachers.index')->with('message', 'Guru berhasil ditambahkan');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == 23000) {
                return redirect()->back()
                    ->withInput()
                    ->with('error', 'Data guru sudah ada (NIP, NUPTK, atau Email duplikat).');
            }
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat menyimpan data guru.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat menyimpan data guru. Silakan coba lagi.');
        }
    }

    public function edit(Teacher $teacher){
        return inertia::render('Teachers/Edit', compact('teacher'));
    }
    public function update(Request $request, Teacher $teacher){
        try {
            $validated = $request->validate([
                'fhoto' => 'nullable|string|max:255',
                'nama_guru' => 'required|string|max:255',
                'nip' => 'nullable|string|max:255|unique:teachers,nip,'.$teacher->id,
                'nuptk' => 'nullable|string|max:255|unique:teachers,nuptk,'.$teacher->id,
                'email' => 'required|email|max:255|unique:teachers,email,'.$teacher->id,
                'no_telp' => 'required|string|max:255',
                'alamat' => 'nullable|string|max:255',
                'tanggal_lahir' => 'nullable|date',
                'tempat_lahir' => 'nullable|string|max:255',
            ], [
                'nama_guru.required' => 'Nama guru wajib diisi.',
                'nama_guru.string' => 'Nama guru harus berupa teks.',
                'nama_guru.max' => 'Nama guru maksimal 255 karakter.',
                'nip.string' => 'NIP harus berupa teks.',
                'nip.max' => 'NIP maksimal 255 karakter.',
                'nip.unique' => 'NIP sudah terdaftar.',
                'nuptk.string' => 'NUPTK harus berupa teks.',
                'nuptk.max' => 'NUPTK maksimal 255 karakter.',
                'nuptk.unique' => 'NUPTK sudah terdaftar.',
                'email.required' => 'Email wajib diisi.',
                'email.email' => 'Format email tidak valid.',
                'email.max' => 'Email maksimal 255 karakter.',
                'email.unique' => 'Email sudah terdaftar.',
                'no_telp.required' => 'Nomor telepon wajib diisi.',
                'no_telp.string' => 'Nomor telepon harus berupa teks.',
                'no_telp.max' => 'Nomor telepon maksimal 255 karakter.',
                'alamat.string' => 'Alamat harus berupa teks.',
                'alamat.max' => 'Alamat maksimal 255 karakter.',
                'tanggal_lahir.date' => 'Format tanggal lahir tidak valid.',
                'tempat_lahir.string' => 'Tempat lahir harus berupa teks.',
                'tempat_lahir.max' => 'Tempat lahir maksimal 255 karakter.',
            ]);

            $teacher->update($validated);
            return redirect()->route('teachers.index')->with('message', 'Guru berhasil diupdate');

        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput()
                ->with('error', 'Validasi gagal. Periksa kembali input Anda.');
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == 23000) {
                return redirect()->back()
                    ->withInput()
                    ->with('error', 'Data guru sudah ada (NIP, NUPTK, atau Email duplikat).');
            }
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan database saat mengupdate data guru.');
        } catch (\Exception $e) {
            return redirect()->back()
                ->withInput()
                ->with('error', 'Terjadi kesalahan saat mengupdate data guru. Silakan coba lagi.');
        }
    }

    public function destroy(Teacher $teacher){
        try {
            $teacher->delete();
            return redirect()->route('teachers.index')->with('message', 'Guru berhasil dihapus');
        } catch (\Illuminate\Database\QueryException $e) {
            if ($e->getCode() == 23000) {
                return redirect()->route('teachers.index')
                    ->with('error', 'Tidak dapat menghapus guru ini karena masih menjadi wali kelas. Silakan ubah wali kelas terlebih dahulu.');
            }
            return redirect()->route('teachers.index')
                ->with('error', 'Terjadi kesalahan saat menghapus data guru.');
        }
    }
}
