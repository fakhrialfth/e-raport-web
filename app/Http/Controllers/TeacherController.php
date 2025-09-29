<?php

namespace App\Http\Controllers;

use App\Models\Teacher;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TeacherController extends Controller
{
    public function index(){
        $teachers = Teacher::all();
        return Inertia::render('Teachers/Index', compact('teachers'));
    }

    public function create(){
        return Inertia::render('Teachers/Create');
    }
    public function store(Request $request){
       $request->validate([
        'fhoto' => 'nullable|string|max:255',
        'nama_guru' => 'required|string|max:255',
        'nip' => 'required|string|max:255',
        'nuptk' => 'required|string|max:255',
        'email' => 'required|string|max:255',
        'no_telp' => 'required|string|max:255',
        'alamat' => 'nullable|string|max:255',
        'mapel' => 'nullable|string|max:255',
        'tanggal_lahir' => 'nullable|date',
        'tempat_lahir' => 'nullable|string|max:255',
        'jenis_kelamin' => 'nullable|string|max:255',
        'agama' => 'nullable|string|max:255',
        'status_perkawinan' => 'nullable|string|max:255',
        'pendidikan_terakhir' => 'nullable|string|max:255'
       ]);

       Teacher::create($request->all());
       return redirect()->route('teachers.index')->with('message', 'Guru berhasil ditambahkan');

    }

    public function edit(Teacher $teacher){
        return inertia::render('Teachers/Edit', compact('teacher'));
    }
    public function update(Request $request, Teacher $teacher){
        $request->validate([
            'fhoto' => 'nullable|string|max:255',
            'nama_guru' => 'required|string|max:255',
            'nip' => 'required|string|max:255',
            'nuptk' => 'required|string|max:255',
            'email' => 'required|string|max:255',
            'no_telp' => 'required|string|max:255',
            'alamat' => 'nullable|string|max:255',
            'mapel' => 'nullable|string|max:255',
            'tanggal_lahir' => 'nullable|date',
            'tempat_lahir' => 'nullable|string|max:255',
            'jenis_kelamin' => 'nullable|string|max:255',
            'agama' => 'nullable|string|max:255',
            'status_perkawinan' => 'nullable|string|max:255',
            'pendidikan_terakhir' => 'nullable|string|max:255'
        ]);

        $teacher->update([
            'fhoto' => $request->input('fhoto'),
            'nama_guru' => $request->input('nama_guru'),
            'nip' => $request->input('nip'),
            'nuptk' => $request->input('nuptk'),
            'email' => $request->input('email'),
            'no_telp' => $request->input('no_telp'),
            'alamat' => $request->input('alamat'),
            'mapel' => $request->input('mapel'),
            'tanggal_lahir' => $request->input('tanggal_lahir'),
            'tempat_lahir' => $request->input('tempat_lahir'),
            'jenis_kelamin' => $request->input('jenis_kelamin'),
            'agama' => $request->input('agama'),
            'status_perkawinan' => $request->input('status_perkawinan'),
            'pendidikan_terakhir' => $request->input('pendidikan_terakhir')
        ]);

        return redirect()->route('teachers.index')->with('message', 'Guru berhasil diupdate');
    }

    public function destroy(Teacher $teacher){
        $teacher->delete();
        return redirect()->route('teachers.index')->with('message', 'Guru berhasil dihapus');
    }
}
