<?php

namespace App\Http\Controllers;

use App\Models\SchoolProfile;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SchoolProfileController extends Controller
{
    public function index(){
        $schoolProfile = SchoolProfile::first();
        return Inertia::render('SchoolProfile/Index', compact('schoolProfile'));
    }

    // public function create(Request $request){
    //     $request->validate([
    //         'logo' => 'nullable|string|max:255',
    //         'nama_sekolah' => 'required|string|max:255',
    //         'npsn' => 'required|string|max:255',
    //         'alamat_sekolah' => 'required|string|max:255',
    //         'desa' => 'required|string|max:255',
    //         'kecamatan' => 'required|string|max:255',
    //         'kabupaten' => 'required|string|max:255',
    //         'provinsi' => 'required|string|max:255'
    //     ]);

    //     SchoolProfile::create($request->all());
    //     return redirect()->route('school-profile.index')->with('message', 'Identitas sekolah berhasil ditambahkan');
    // }

     public function update(Request $request, SchoolProfile $school_profile){
        $request->validate([
            'logo' => 'nullable|string|max:255',
            'nama_sekolah' => 'required|string|max:255',
            'npsn' => 'required|string|max:255',
            'alamat_sekolah' => 'required|string|max:255',
            'tahun_ajaran' => 'required|string|max:255',
            'desa' => 'required|string|max:255',
            'kecamatan' => 'required|string|max:255',
            'kabupaten' => 'required|string|max:255',
            'provinsi' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'nama_kepala_sekolah' => 'required|string|max:255'
        ], [
            'tahun_ajaran.required' => 'Tahun ajaran wajib diisi.',
            'tahun_ajaran.string' => 'Tahun ajaran harus berupa teks.',
            'tahun_ajaran.max' => 'Tahun ajaran maksimal 255 karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'nama_kepala_sekolah.max' => 'Nama kepala sekolah maksimal 255 karakter.'
        ]);


        $school_profile->update([
            'logo' => $request->input('logo'),
            'nama_sekolah' => $request->input('nama_sekolah'),
            'npsn' => $request->input('npsn'),
            'alamat_sekolah' => $request->input('alamat_sekolah'),
            'tahun_ajaran' => $request->input('tahun_ajaran'),
            'desa' => $request->input('desa'),
            'kecamatan' => $request->input('kecamatan'),
            'kabupaten' => $request->input('kabupaten'),
            'provinsi' => $request->input('provinsi'),
            'email' => $request->input('email'),
            'nama_kepala_sekolah' => $request->input('nama_kepala_sekolah')
        ]);

        return redirect()->route('school-profile.index')->with('message', 'Identitas sekolah berhasil diperbarui');
    }
}
