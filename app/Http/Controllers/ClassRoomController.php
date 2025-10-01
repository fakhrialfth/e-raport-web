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
         $request->validate([
          'nama_kelas' => 'required|string|max:255',
          'sub_kelas' => 'required|string|max:255',
          'jumlah_siswa' => 'nullable|integer',
          'wali_kelas_id' => 'required|exists:teachers,id'
         ]);

       ClassRoom::create($request->all());
       return redirect()->route('class-room.index')->with('message', 'Kelas berhasil ditambahkan');

    }

    public function edit(ClassRoom $classRoom){
        $teachers = Teacher::all();
        return Inertia::render('ClassRoom/Edit', [
            'kelas' => $classRoom,
            'teachers'  => $teachers,
        ]);
    }
    public function update(Request $request, ClassRoom $classRoom){
        $request->validate([
            'nama_kelas' => 'required|string|max:255',
            'sub_kelas' => 'required|string|max:255',
            'jumlah_siswa' => 'nullable|integer',
            'wali_kelas_id' => 'required|exists:teachers,id'
        ]);

        $classRoom->update([
            'nama_kelas' => $request->input('nama_kelas'),
            'sub_kelas' => $request->input('sub_kelas'),
            'jumlah_siswa' => $request->input('jumlah_siswa'),
            'wali_kelas_id' => $request->input('wali_kelas_id')
        ]);

        return redirect()->route('class-room.index')->with('message', 'Kelas berhasil diupdate');
    }

    public function destroy(ClassRoom $classRoom){
        $classRoom->delete();
        return redirect()->route('class-room.index')->with('message', 'Kelas berhasil dihapus');
    }
}
