<?php

namespace App\Http\Controllers;

use App\Imports\StudentsImport;
use App\Models\Student;
use App\Models\ClassRoom;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class StudentController extends Controller
{
    public function index(Request $request){
        $kelas = ClassRoom::all();
        $id_kelas = $request->query('id_kelas');

        // Save selected class to session for use in other methods
        if ($id_kelas) {
            session(['selected_kelas' => $id_kelas]);
        }

        $students = collect(); // default kosong
        if ($id_kelas) {
            $students = Student::with('classRoom')
                ->where('id_kelas', $id_kelas)
                ->get();
        }

        return Inertia::render('Students/Index', [
            'kelas' => $kelas,
            'students' => $students,
            'selected_kelas' => $id_kelas,
        ]);
    }

    public function import(Request $request){
        $request->validate([
            'file' => 'required|mimes:xlsx,xls,csv'
        ]);

        Excel::import(new StudentsImport, $request->file('file'));

        // Get the current selected class from query parameter or session
        $selectedKelas = $request->query('id_kelas') ?? session('selected_kelas');

        return redirect()->route('students.index', ['id_kelas' => $selectedKelas])->with('message', 'Data siswa berhasil diimport!');
    }

    public function edit(Student $student){
        $classRoom= ClassRoom::all();
        return Inertia::render('Students/Edit', [
            'student' => $student,
            'kelas'  => $classRoom,
        ]);
    }
    public function update(Request $request, Student $student){
        $request->validate([
            'fhoto'          => 'nullable|string|max:255',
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
            'alamat'         => 'nullable|string|max:255',
        ]);

        $student->update([
            'fhoto'          => $request->input('fhoto'),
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
            'alamat'         => $request->input('alamat'),
        ]);

        // Use the updated class ID or fallback to selected class
        $redirectKelas = $student->id_kelas ?? session('selected_kelas');

        return redirect()->route('students.index', ['id_kelas' => $redirectKelas])->with('message', 'Siswa berhasil diupdate');
    }

    public function destroy(Student $student){
        $student->delete();

        // Use the deleted student's class or fallback to selected class
        $redirectKelas = $student->id_kelas ?? session('selected_kelas');

        return redirect()->route('students.index', ['id_kelas' => $redirectKelas])->with('message', 'Siswa berhasil dihapus');
    }
}
