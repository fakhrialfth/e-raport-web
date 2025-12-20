<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use App\Http\Controllers\Traits\HasSchoolScope;

class TeacherController extends Controller
{
    use HasSchoolScope;
    public function index(Request $request){
        $query = Teacher::with('classRooms')->orderBy('nama_guru', 'asc');

        // Apply school scope
        $this->applySchoolScope($query, $request);

        $teachers = $query->get()->map(function ($teacher) {
            $teacher->wali_kelas_info = $teacher->classRooms->map(function ($classRoom) {
                return $classRoom->nama_kelas . ($classRoom->sub_kelas ? ' ' . $classRoom->sub_kelas : '');
            })->implode(', ');
            $teacher->foto_url = $teacher->fotoUrl;
            return $teacher;
        });
        return Inertia::render('Teachers/Index', compact('teachers'));
    }

    public function create(){
        return Inertia::render('Teachers/Create');
    }
    public function store(Request $request){
        try {
            // Get all input first to handle date conversion
            $input = $request->all();

            // Convert DD/MM/YYYY to YYYY-MM-DD for tanggal_lahir if present
            if (!empty($input['tanggal_lahir'])) {
                $tanggalLahir = $input['tanggal_lahir'];

                // Check if date is in DD/MM/YYYY format
                if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $tanggalLahir, $matches)) {
                    $day = $matches[1];
                    $month = $matches[2];
                    $year = $matches[3];

                    // Validate date components
                    if (checkdate($month, $day, $year)) {
                        $input['tanggal_lahir'] = "$year-$month-$day";
                    } else {
                        return redirect()->back()
                            ->withInput()
                            ->with('error', 'Tanggal lahir tidak valid. Gunakan format DD/MM/YYYY (contoh: 12/02/1998).');
                    }
                } elseif (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggalLahir)) {
                    return redirect()->back()
                        ->withInput()
                        ->with('error', 'Format tanggal lahir harus DD/MM/YYYY (contoh: 12/02/1998) atau YYYY-MM-DD.');
                }
            }

            $validated = $request->validate([
                'foto' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // max 2MB
                'nama_guru' => 'required|string|max:255',
                'nip' => 'nullable|string|max:255|unique:teachers,nip',
                'nuptk' => 'nullable|string|max:255|unique:teachers,nuptk',
                'email' => 'required|email|max:255|unique:teachers,email',
                'no_telp' => 'required|string|max:255',
                'alamat' => 'nullable|string|max:255',
                'tanggal_lahir' => 'nullable|date',
                'tempat_lahir' => 'nullable|string|max:255',
            ], [
                'foto.image' => 'File harus berupa gambar.',
                'foto.mimes' => 'Format foto harus jpeg, png, atau jpg.',
                'foto.max' => 'Ukuran foto maksimal 2MB.',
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
            ], $input);

            // Handle photo upload
            $fotoPath = null;
            if ($request->hasFile('foto')) {
                $foto = $request->file('foto');
                $fotoName = 'guru_' . Str::random(10) . '_' . time() . '.' . $foto->getClientOriginalExtension();
                $fotoPath = $foto->storeAs('teachers', $fotoName, 'photos');
            }

            // Create teacher with photo path
            $teacherData = $validated;
            unset($teacherData['foto']); // Remove file from validation array
            $teacherData['foto'] = $fotoPath; // Add photo path

            // Apply school scope
            $teacherData = $this->createWithSchool($request, $teacherData);

            Teacher::create($teacherData);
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
        // Add foto_url to teacher data for frontend
        $teacher->foto_url = $teacher->fotoUrl;
        return inertia::render('Teachers/Edit', compact('teacher'));
    }
    public function update(Request $request, Teacher $teacher){
        try {
            // Get all input first to handle date conversion
            $input = $request->all();

            // Convert DD/MM/YYYY to YYYY-MM-DD for tanggal_lahir if present
            if (!empty($input['tanggal_lahir'])) {
                $tanggalLahir = $input['tanggal_lahir'];

                // Check if date is in DD/MM/YYYY format
                if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $tanggalLahir, $matches)) {
                    $day = $matches[1];
                    $month = $matches[2];
                    $year = $matches[3];

                    // Validate date components
                    if (checkdate($month, $day, $year)) {
                        $input['tanggal_lahir'] = "$year-$month-$day";
                    } else {
                        return redirect()->back()
                            ->withInput()
                            ->with('error', 'Tanggal lahir tidak valid. Gunakan format DD/MM/YYYY (contoh: 12/02/1998).');
                    }
                } elseif (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggalLahir)) {
                    return redirect()->back()
                        ->withInput()
                        ->with('error', 'Format tanggal lahir harus DD/MM/YYYY (contoh: 12/02/1998) atau YYYY-MM-DD.');
                }
            }

            $validated = $request->validate([
                'foto' => 'nullable|image|mimes:jpeg,png,jpg|max:2048', // max 2MB
                'nama_guru' => 'required|string|max:255',
                'nip' => 'nullable|string|max:255|unique:teachers,nip,'.$teacher->id,
                'nuptk' => 'nullable|string|max:255|unique:teachers,nuptk,'.$teacher->id,
                'email' => 'required|email|max:255|unique:teachers,email,'.$teacher->id,
                'no_telp' => 'required|string|max:255',
                'alamat' => 'nullable|string|max:255',
                'tanggal_lahir' => 'nullable|date',
                'tempat_lahir' => 'nullable|string|max:255',
            ], [
                'foto.image' => 'File harus berupa gambar.',
                'foto.mimes' => 'Format foto harus jpeg, png, atau jpg.',
                'foto.max' => 'Ukuran foto maksimal 2MB.',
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
            ], $input);

            // Handle photo upload
            $fotoPath = $teacher->foto; // Keep existing photo if no new photo uploaded
            if ($request->hasFile('foto')) {
                // Delete old photo if exists
                if ($teacher->foto) {
                    Storage::disk('photos')->delete($teacher->foto);
                }

                // Upload new photo
                $foto = $request->file('foto');
                $fotoName = 'guru_' . Str::random(10) . '_' . time() . '.' . $foto->getClientOriginalExtension();
                $fotoPath = $foto->storeAs('teachers', $fotoName, 'photos');
            }

            // Update teacher with photo path
            $teacherData = $validated;
            unset($teacherData['foto']); // Remove file from validation array
            $teacherData['foto'] = $fotoPath; // Add photo path

            $teacher->update($teacherData);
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
