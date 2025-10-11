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

    /**
     * Store or update school profile (create if doesn't exist, update if exists)
     */
    public function storeOrUpdate(Request $request)
    {
        $request->validate([
            'logo' => 'nullable|string|max:255',
            'nama_sekolah' => 'required|string|max:255',
            'npsn' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'nama_kepala_sekolah' => 'required|string|max:255',
            'alamat_sekolah' => 'required|string|max:255',
            'desa' => 'required|string|max:255',
            'kecamatan' => 'required|string|max:255',
            'kabupaten' => 'required|string|max:255',
            'provinsi' => 'required|string|max:255',
            'tahun_ajaran' => 'required|string|max:255',
        ], [
            'nama_sekolah.required' => 'Nama sekolah wajib diisi.',
            'nama_sekolah.max' => 'Nama sekolah maksimal 255 karakter.',
            'npsn.required' => 'NPSN wajib diisi.',
            'npsn.max' => 'NPSN maksimal 255 karakter.',
            'email.email' => 'Format email tidak valid.',
            'email.max' => 'Email maksimal 255 karakter.',
            'email.required' => 'Email wajib diisi.',
            'nama_kepala_sekolah.required' => 'Nama kepala sekolah wajib diisi.',
            'nama_kepala_sekolah.max' => 'Nama kepala sekolah maksimal 255 karakter.',
            'alamat_sekolah.required' => 'Alamat sekolah wajib diisi.',
            'alamat_sekolah.max' => 'Alamat sekolah maksimal 255 karakter.',
            'desa.required' => 'Desa wajib diisi.',
            'desa.max' => 'Desa maksimal 255 karakter.',
            'kecamatan.required' => 'Kecamatan wajib diisi.',
            'kecamatan.max' => 'Kecamatan maksimal 255 karakter.',
            'kabupaten.required' => 'Kabupaten wajib diisi.',
            'kabupaten.max' => 'Kabupaten maksimal 255 karakter.',
            'provinsi.required' => 'Provinsi wajib diisi.',
            'provinsi.max' => 'Provinsi maksimal 255 karakter.',
            'tahun_ajaran.required' => 'Tahun ajaran wajib diisi.',
            'tahun_ajaran.string' => 'Tahun ajaran harus berupa teks.',
            'tahun_ajaran.max' => 'Tahun ajaran maksimal 255 karakter.',
        ]);

        // Gunakan firstOrCreate untuk ensure hanya ada satu data school profile
        // atau updateOrCreate dengan ID pertama yang ditemukan
        $existingProfile = SchoolProfile::first();

        if ($existingProfile) {
            // Update existing profile
            $existingProfile->update([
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

            $message = 'Identitas sekolah berhasil diperbarui';
            $schoolProfile = $existingProfile;
        } else {
            // Create new profile
            $schoolProfile = SchoolProfile::create([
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

            $message = 'Identitas sekolah berhasil ditambahkan';
        }

        return redirect()->route('school-profile.index')->with('message', $message);
    }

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
